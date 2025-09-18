from django.db import models

class Recommendation(models.Model):
    # A timestamp that is automatically set when a record is created
    timestamp = models.DateTimeField(auto_now_add=True)
    
    # The emotion that was detected
    emotion = models.CharField(max_length=50)
    
    # The list of recommended songs, stored as a JSON object
    songs = models.JSONField()
    
    # The recommended quote, also stored as JSON (can be empty)
    quote = models.JSONField(null=True, blank=True)

    def __str__(self):
        return f"Recommendation for '{self.emotion}' at {self.timestamp.strftime('%Y-%m-%d %H:%M')}"

class Quote(models.Model):
    # The text of the quote
    content = models.TextField()
    
    # The author of the quote
    author = models.CharField(max_length=100)
    
    # The category or tag for the quote (e.g., 'hope', 'happiness')
    tag = models.CharField(max_length=50)

    def __str__(self):
        return f'"{self.content}" - {self.author}'