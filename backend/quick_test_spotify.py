import os

# Set environment variables before importing spotipy
os.environ['SPOTIPY_CLIENT_ID'] = '4142e993fe3c42c486a913dc11bf819c'
os.environ['SPOTIPY_CLIENT_SECRET'] = '943d002f04604ce8a1744ab06b9414ce'

from spotipy import Spotify
from spotipy.oauth2 import SpotifyClientCredentials

creds = SpotifyClientCredentials()
sp = Spotify(client_credentials_manager=creds)
print(sp.search(q='pop', type='track', limit=1)['tracks']['items'][0]['name'])