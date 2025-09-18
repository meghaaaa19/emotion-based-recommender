from rest_framework.decorators import api_view
from rest_framework.response import Response
from .recommender import get_spotify_recs, get_quote
from .models import Recommendation  # Import the new model

@api_view(['POST'])
def recommend(request):
    """
    Expects JSON: { "emotion": "happy", "mode": "songs" | "quotes" | "both" }
    """
    data = request.data
    emotion = (data.get("emotion") or "happy").lower()
    mode = data.get("mode", "both")
    
    response_data = {"detected_emotion": emotion}
    
    # Initialize variables to hold the recommendation data
    songs_data = []
    quote_data = None

    if mode in ("songs", "both"):
        songs_data = get_spotify_recs(emotion)
        response_data["songs"] = songs_data

    if mode in ("quotes", "both"):
        quote_data = get_quote(emotion)
        response_data["quote"] = quote_data

    # --- This is the new part: Save the recommendation to the database ---
    try:
        Recommendation.objects.create(
            emotion=emotion,
            songs=songs_data,
            quote=quote_data
        )
        print(f"Successfully saved recommendation for emotion: {emotion}")
    except Exception as e:
        print(f"Error saving recommendation to database: {e}")
    # --------------------------------------------------------------------

    return Response(response_data)
