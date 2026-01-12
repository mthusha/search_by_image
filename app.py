from flask import Flask, request, jsonify, render_template
import json
from feature_extractor import extract_vector
from similarity import find_similar
import mysql.connector
from flask_cors import CORS

app = Flask(__name__)

CORS(app)



def get_db():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="admin",
        database="images_search"
    )

@app.route("/save-image-vector", methods=["POST"])
def save_image_vector():
    image = request.files["image"]
    name = request.form["name"]

    image_path = f"uploads/{image.filename}"
    image.save(image_path)

    vector = extract_vector(image_path) 

    db = get_db()
    cursor = db.cursor()

    cursor.execute(
        "INSERT INTO product_images (name, vector) VALUES (%s, %s)",
        (name, json.dumps(vector))
    )

    db.commit()
    cursor.close()
    db.close()

    return jsonify({"message": "Image vector saved successfully"})


@app.route("/search-by-image", methods=["POST"])
def search_by_image():
    query_image = request.files["image"]

    query_path = "query.jpg"
    query_image.save(query_path)

    query_vector = extract_vector(query_path)

    db = get_db()
    cursor = db.cursor(dictionary=True)

    cursor.execute("SELECT id, name, vector FROM product_images")
    products = cursor.fetchall()

    cursor.close()
    db.close()

    product_vectors = [json.loads(p["vector"]) for p in products]

    results = find_similar(query_vector, product_vectors)

    response = []
    for index, score in results:
        response.append({
            "id": products[index]["id"],
            "name": products[index]["name"],
            "similarity": float(score)
        })

    return jsonify(response)

@app.route("/")
def index():
    return render_template("index.html")

if __name__ == "__main__":
    app.run(port=5001)
