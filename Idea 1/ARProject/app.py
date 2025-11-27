from flask import Flask, render_template, send_from_directory
import os

app = Flask(__name__, static_folder="static", template_folder="templates")

@app.route("/")
def index():
    return render_template("index.html")
@app.route("/try")
def Try():
    return render_template("try.html")

# optional explicit route for .glb/.usdz if you need special headers
@app.route("/<path:filename>")
def models(filename):
    return send_from_directory(os.path.join(app.root_path, "static"), filename)

if __name__ == "__main__":
    # For local testing (bind 0.0.0.0 so other devices on Wi-Fi can reach it)
    app.run(host="0.0.0.0", port=5000, debug=True)
