

const map = new mapboxgl.Map({
   accessToken: mapToken,
   container: 'map',
   style: 'mapbox://styles/mapbox/standard', // Use the standard style for the map
   projection: 'globe', // display the map as a globe
   zoom: 9, // initial zoom level, 0 is the world view, higher values zoom in
   center: listing.geometry.coordinates // center the map on this longitude and latitude
});

map.addControl(new mapboxgl.NavigationControl());
map.scrollZoom.disable();

map.on('style.load', () => {
   map.setFog({}); // Set the default atmosphere style
});


const marker = new mapboxgl.Marker()
   .setLngLat(listing.geometry.coordinates)
   .setPopup(new mapboxgl.Popup({offset: 25}).setDOMContent(createPopupContent()))
   .addTo(map);

function createPopupContent() {
   const popupContent = document.createElement("div");
   const title = document.createElement("h4");
   const description = document.createElement("p");

   title.textContent = listing.location;
   description.textContent = "u will be here";
   popupContent.append(title, description);

   return popupContent;
}