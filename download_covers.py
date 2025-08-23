import requests
import os
import urllib.parse

books = [
    {"name": "1984", "author": "George Orwell"},
    {"name": "To Kill a Mockingbird", "author": "Harper Lee"},
    {"name": "Pride and Prejudice", "author": "Jane Austen"},
    {"name": "The Great Gatsby", "author": "F. Scott Fitzgerald"},
    {"name": "Moby-Dick", "author": "Herman Melville"},
    {"name": "The Catcher in the Rye", "author": "J.D. Salinger"},
    {"name": "The Hobbit", "author": "J.R.R. Tolkien"},
    {"name": "Fahrenheit 451", "author": "Ray Bradbury"},
    {"name": "Crime and Punishment", "author": "Fyodor Dostoevsky"},
    {"name": "The Brothers Karamazov", "author": "Fyodor Dostoevsky"},
    {"name": "Brave New World", "author": "Aldous Huxley"},
    {"name": "War and Peace", "author": "Leo Tolstoy"},
    {"name": "Anna Karenina", "author": "Leo Tolstoy"},
    {"name": "The Divine Comedy", "author": "Dante Alighieri"},
    {"name": "Les Misérables", "author": "Victor Hugo"},
    {"name": "Frankenstein", "author": "Mary Shelley"},
    {"name": "Dracula", "author": "Bram Stoker"},
    {"name": "Don Quixote", "author": "Miguel de Cervantes"},
    {"name": "The Odyssey", "author": "Homer"},
    {"name": "The Iliad", "author": "Homer"}
]

# Folder to save covers
os.makedirs("covers", exist_ok=True)

for book in books:
    title = urllib.parse.quote(book["name"])
    author = urllib.parse.quote(book["author"])
    url = f"https://openlibrary.org/search.json?title={title}&author={author}"

    try:
        response = requests.get(url)
        data = response.json()
        cover_url = None

        if data["docs"]:
            cover_id = data["docs"][0].get("cover_i")
            if cover_id:
                cover_url = f"https://covers.openlibrary.org/b/id/{cover_id}-M.jpg"

        # Fallback to placeholder if no cover found
        if not cover_url:
            cover_url = "https://via.placeholder.com/150x220?text=Book+Cover"

        # Download image
        img_data = requests.get(cover_url).content
        filename = os.path.join("covers", f"{book['name'].replace(' ', '_')}.jpg")
        with open(filename, "wb") as f:
            f.write(img_data)
        print(f"Downloaded cover for '{book['name']}'")

    except Exception as e:
        print(f"Error downloading cover for '{book['name']}': {e}")