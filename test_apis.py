import urllib.request
import json
import time
import urllib.error

API_KEY = "AIzaSyDPbNP0BvraMqYapZpp7Egd-e5hONSfxTM"

def test_places():
    req = urllib.request.Request('https://places.googleapis.com/v1/places:autocomplete',
                                 data=json.dumps({'input': 'sao paulo'}).encode('utf-8'),
                                 headers={'Content-Type': 'application/json',
                                          'X-Goog-Api-Key': API_KEY,
                                          'X-Goog-FieldMask': 'suggestions.placePrediction.text'})
    try:
        urllib.request.urlopen(req)
        return True
    except urllib.error.HTTPError as e:
        return False

def test_routes():
    req = urllib.request.Request('https://routes.googleapis.com/directions/v2:computeRoutes',
                                 data=json.dumps({"origin": {"address": "sao paulo"}, "destination": {"address": "rio de janeiro"}, "travelMode": "DRIVE"}).encode('utf-8'),
                                 headers={'Content-Type': 'application/json',
                                          'X-Goog-Api-Key': API_KEY,
                                          'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline'})
    try:
        urllib.request.urlopen(req)
        return True
    except urllib.error.HTTPError as e:
        return False

print("Polling APIs for up to 60 seconds...")
for i in range(12):
    places_ok = test_places()
    routes_ok = test_routes()
    print(f"[{i*5}s] Places API: {'OK' if places_ok else 'BLOCKED'}, Routes API: {'OK' if routes_ok else 'BLOCKED'}")
    if places_ok and routes_ok:
        print("Both APIs are now active!")
        break
    time.sleep(5)
