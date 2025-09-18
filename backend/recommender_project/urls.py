from django.urls import path, include

urlpatterns = [
    path("api/", include("api.urls")),
]
from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    # This is the new line you need to add for the admin site
    path('admin/', admin.site.urls), 
    
    # This is your existing line for the API
    path('api/', include('api.urls')),
]
