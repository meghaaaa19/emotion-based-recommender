import os
import requests
import random  # Import the random module
from dotenv import load_dotenv
from spotipy import Spotify
from spotipy.oauth2 import SpotifyClientCredentials

load_dotenv()
SPOTIFY_CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID")
SPOTIFY_CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET")

def _spotify_client():
    creds = SpotifyClientCredentials(client_id=SPOTIFY_CLIENT_ID, client_secret=SPOTIFY_CLIENT_SECRET)
    sp = Spotify(client_credentials_manager=creds)
    return sp

# Mood-soothing keyword mapping
MOOD_SOOTHING_KEYWORDS = {
    "happy": "feel-good pop",
    "sad": "heartbreak acoustic",
    "calm": "peaceful ambient instrumental",
    "relaxed": "gentle lofi chill",
    "angry": "rage calming peaceful piano",
    "energetic": "upbeat fun dance",
    "excited": "celebratory party pop",
    "surprised": "pleasant pop indie",
    "neutral": "mellow indie chill"
}

def get_spotify_recs(emotion, limit=8):
    """
    Returns a randomized list of tracks using the Search endpoint.
    """
    sp = _spotify_client()
    query = MOOD_SOOTHING_KEYWORDS.get(emotion.lower(), "popular relaxing songs")
    
    try:
        # --- THIS IS THE NEW PART: Add randomness to the search ---
        # Get results from a random starting point (offset) between 0 and 20
        random_offset = random.randint(0, 20)
        results = sp.search(q=query, type='track', limit=limit, offset=random_offset)
        # -------------------------------------------------------------
        
        tracks = []
        for item in results['tracks']['items']:
            if item['album']['images'] and item['external_urls']['spotify']:
                tracks.append({
                    "name": item['name'],
                    "artists": ", ".join([a['name'] for a in item['artists']]),
                    "url": item['external_urls']['spotify'],
                    "image": item['album']['images'][0]['url']
                })
        return tracks
    except Exception as e:
        print(f"An error occurred with Spotify search: {e}")
        return []

def get_quote(emotion):
    # ... (this function remains the same) ...
    tag_map = {
        "happy": "happiness", "sad": "hope", "calm": "wisdom", "angry": "wisdom",
        "energetic": "inspirational", "excited": "inspirational", "neutral": "life",
        "relaxed": "wisdom", "surprised": "famous-quotes"
    }
    tag = tag_map.get(emotion.lower(), "inspirational")
    url = f"https://api.quotable.io/random?tags={tag}"
    try:
        r = requests.get(url, timeout=5)
        if r.status_code == 200:
            j = r.json()
            return {"content": j.get("content"), "author": j.get("author")}
    except Exception:
        pass
    return {"content": "The best way to predict the future is to create it.", "author": "Peter Drucker"}
