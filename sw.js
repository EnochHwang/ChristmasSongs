var CACHE_NAME = 'ChristmasSongs-cache-v1.1';
// include all the files for offline access

// CACHE_FILES moved to file_lists.js
//const CACHE_FILES = ['index.html', 'manifest.json', 'styles.css', 'app.js',
//  ...
//  ];
// Hmmm, seems to have problems when CACHE_FILES is moved to file_lists.js
// Get the error CACHE_FILES not defined

const CACHE_FILES = [
  'index.html', 'manifest.json', 'styles.css', 'app.js',
  'https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.css',
  'https://cdn.jsdelivr.net/npm/swiper@10/swiper-bundle.min.js',
  
  'icons/icon-16.png',
  'icons/icon-32.png',
  'icons/icon-192.png',
  "icons/icon-512.png",
  'icons/ic_bookmark.png',
  'icons/ic_drag.png',
  'icons/ic_number.png',
  'icons/ic_pause.png',
  'icons/ic_play.png',
  'icons/ic_search.png',
  'icons/ic_settings.png',
  'icons/ic_stop.png',
  'icons/ic_title.png',
  'icons/ic_trash.png',

  "songsheets/about.png",
  "songsheets/Angels From the Realms of Glory.png",
  "songsheets/Angels We Have Heard on High.png",
  "songsheets/Auld Lang Syne.png",
  "songsheets/Away in a Manger (Cradle).png",
  "songsheets/Away in a Manger (Murray).png",
  "songsheets/Blue Christmas.png",
  "songsheets/Carol of the Bells.png",
  "songsheets/Chestnuts Roasting on an Open Fire.png",
  "songsheets/Chestnuts Roasting on an Open Fire2.png",
  "songsheets/Deck the Halls.png",
  "songsheets/Ding Dong Merrily On High.png",
  "songsheets/For Unto Us a Child Is Born.png",
  "songsheets/Frosty the Snow Man.png",
  "songsheets/Frosty the Snow Man2.png",
  "songsheets/Go, Tell It on the Mountain.png",
  "songsheets/God Rest Ye Merry, Gentlemen.png",
  "songsheets/Good Christians, Now Rejoice.png",
  "songsheets/Good King Wenceslas.png",
  "songsheets/Greensleeves.png",
  "songsheets/Hark! the Herald Angels Sing.png",
  "songsheets/Have Yourself a Merry Little Christmas.png",
  "songsheets/Have Yourself a Merry Little Christmas2.png",
  "songsheets/Here Comes Santa Claus.png",
  "songsheets/Here We Come A-Caroling.png",
  "songsheets/I Heard the Bells on Christmas Day.png",
  "songsheets/I Saw Mommy Kissing Santa Claus.png",
  "songsheets/I Saw Three Ships.png",
  "songsheets/I Wonder as I Wander.png",
  "songsheets/I\'ll Be Home for Christmas.png",
  "songsheets/I\'m dreaming of a white Christmas.png",
  "songsheets/I\'m dreaming of a white Christmas2.png",
  "songsheets/I\'m dreaming of a white Christmas3.png",
  "songsheets/It Came Upon the Midnight Clear.png",
  "songsheets/Jingle Bells.png",
  "songsheets/Jingle-Bell Rock.png",
  "songsheets/Jingle-Bell Rock2.png",
  "songsheets/Jolly Old Saint Nicholas.png",
  "songsheets/Joy to the World.png",
  "songsheets/Let It Snow.png",
  "songsheets/Lo, How a Rose E\'er Blooming.png",
  "songsheets/Mary\'s Little Boy Child.png",
  "songsheets/Now Is Born the Divine Christ Child.png",
  "songsheets/O Christmas Tree.png",
  "songsheets/O Come, All Ye Faithful.png",
  "songsheets/O Come, Little Children.png",
  "songsheets/O Come, O Come, Immanuel.png",
  "songsheets/O Holy Night.png",
  "songsheets/O Holy Night2.png",
  "songsheets/O Little Town of Bethlehem.png",
  "songsheets/Once in Royal David\'s City.png",
  "songsheets/Rudolph the Red-Nosed Reindeer.png",
  "songsheets/Rudolph the Red-Nosed Reindeer2.png",
  "songsheets/Santa Claus Is Comin' to Town.png",
  "songsheets/Santa Claus Is Comin' to Town2.png",
  "songsheets/Silent Night, Holy Night.png",
  "songsheets/Silver Bells.png",
  "songsheets/Sleigh Ride.png",
  "songsheets/Sleigh Ride2.png",
  "songsheets/Sleigh Ride3.png",
  "songsheets/The Birthday of a King.png",
  "songsheets/The Coventry Carol.png",
  "songsheets/The First Noel.png",
  "songsheets/The Holly and the Ivy.png",
  "songsheets/The Little Drummer Boy.png",
  "songsheets/The Twelve Days of Christmas.png",
  "songsheets/The Twelve Days of Christmas2.png",
  "songsheets/There\'s a Song in the Air.png",
  "songsheets/We Three Kings.png",
  "songsheets/We Wish You a Merry Christmas.png",
  "songsheets/What Child Is This.png",
  "songsheets/While Shepherds Watched Their Flocks.png",
  "songsheets/White Christmas.png",
  "songsheets/White Christmas2.png",
  "songsheets/White Christmas3.png",
  "songsheets/White Christmas Jazz.png"

//  "audios/A Love Dream - Liszt.mp3",
//  "audios/You\'ll Never Walk Alone - Rodgers and Hammerstein.mp3"

  ];
  

// Install the Service Worker
self.addEventListener("install", async (event) => {
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CACHE_FILES);
    self.skipWaiting(); // don't wait for sw to stop before updating files
  } catch (error) {
    console.error("Service Worker installation failed:", error);
  }
});

// delete old cache after updating files
self.addEventListener('activate', event => {
  // delete any caches that aren't in CACHE_NAME
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(key => {
        if (key !== CACHE_NAME) {
          return caches.delete(key);
        }
      })
    )).then(() => {
      console.log('files updated to handle fetches!');
    })
  );
});

// Fetch resources from cache first then from server if not in cache
self.addEventListener("fetch", (event) => {
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const cachedResponse = await cache.match(event.request);
        if (cachedResponse) {
          //console.log("got file from cache: ", event.request.url);
          return cachedResponse;
        }

        const fetchResponse = await fetch(event.request);
        if (fetchResponse) {
          console.log("got file from server: ", event.request.url);
          await cache.put(event.request, fetchResponse.clone());
          return fetchResponse;
        }        
        
      } catch (error) {
        console.log("Fetch failed: ", error);
        const cachedResponse = await cache.match("index.html");
        return cachedResponse;
      }
    })()
  );
});