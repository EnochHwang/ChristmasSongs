//////////////////////////////////////////////////////////////////////////////////
// Christmast Songs Progressive Web App (PWA)
// Copyright 2026 Enoch Hwang

const BOOKMARK_STORAGE_KEY = "Christmas_Songs_Bookmarks"; // local storage key name for bookmarks
var currentListPages = ALPHABETIC_PAGES; // initial list

//////////////////////////////////////////////////////////////////////////////////
// Menu bar buttons
function onMenuPress(id) {
  addBookmarkMenuOverlay.style.display = "none";  // hide the Add Bookmark Menu
  //console.log(`Menu button ${id} pressed`);
  //alert(`Menu button ${id} pressed`);
  switch(id) {
    case 'icon': { // app icon
      numericList.style.display = 'none';
      alphabeticList.style.display = 'none';
      bookmarkListContainer.style.display = 'none';
      numericListSidebar.style.display = 'none';
      alphabeticListSidebar.style.display = 'none';
      moreMenuOverlay.style.display = 'none';
      
      stopAudio();
      closeSearch();  // clear search bar if currently being displayed
      
      // go to page 1 of current song
      // get songname
      let currentFullTitle = currentListPages[swiper.activeIndex];
      console.log("currentFullTitle", currentFullTitle);
      if (currentFullTitle) {
        // \d+ matches one or more digits
        // $ ensures they are at the very end of the string
        let baseSongName = currentFullTitle.replace(/\d+$/, '');
        console.log("baseSongName", baseSongName);

        // Find the index of the very first page for this song in the current list
        let firstPageIndex = currentListPages.findIndex(name => name === baseSongName);
        console.log("firstPageIndex", firstPageIndex);

        // If we found it and we aren't already there, slide to it
        if (firstPageIndex !== -1 && firstPageIndex !== swiper.activeIndex) {
            swiper.slideTo(firstPageIndex, 0);
        }
      }
      //alert("v1");
      break;
    }
    case 'search': { // search
      moreMenuOverlay.style.display = 'none';
      navIcons.style.display = 'none';
      searchBarContainer.style.display = 'flex';
      searchInput.focus(); // Automatically pull up keyboard
      // Small delay to allow keyboard animation to start
      setTimeout(adjustSearchListHeight, 100);
      break;
    }
    /*
    case 'numeric': { // numeric list
      moreMenuOverlay.style.display = 'none';
      //console.log("Press numeric list");
      currentListPages = NUMERIC_PAGES;
      if (numericList.style.display === 'none') {  // is the list hidden?
        numericList.style.display = 'block';
        numericListSidebar.style.display = 'flex';
      } else {
        numericList.style.display = 'none';
        numericListSidebar.style.display = 'none';
      }
      // hide the other lists
      alphabeticList.style.display = 'none';
      alphabeticListSidebar.style.display = 'none';
      bookmarkListContainer.style.display = 'none';
      searchList.style.display = 'none';
      break;
    }
    */
    case 'alphabetic': { // alphabetic list
      //console.log("Press alphabetic list");
      currentListPages = ALPHABETIC_PAGES;
      if (alphabeticList.style.display === 'none') {  // is the list hidden?
        alphabeticList.style.display = 'block';
        alphabeticListSidebar.style.display = 'flex';
      } else {
        alphabeticList.style.display = 'none';
        alphabeticListSidebar.style.display = 'none';
      }
      // hide the other lists
      numericList.style.display = 'none';
      numericListSidebar.style.display = 'none';
      bookmarkListContainer.style.display = 'none';
      searchList.style.display = 'none';
      moreMenuOverlay.style.display = 'none';
      break;
    }
    case 'bookmark': { // bookmark list
      if (bookmarkListContainer.style.display === 'none') {
        bookmarkListContainer.style.display = 'flex'; // Use flex, not block!
        createBookmarkList(); 
      } else {
        bookmarkListContainer.style.display = 'none';
      }
      numericList.style.display = 'none';
      numericListSidebar.style.display = 'none';
      alphabeticList.style.display = 'none';
      alphabeticListSidebar.style.display = 'none';
      searchList.style.display = 'none';
      moreMenuOverlay.style.display = 'none';
      break;
    }
    case 'play': { // play
      moreMenuOverlay.style.display = 'none';
      openMusicPlayer();
      break;
    }
    case 'more': { // setup
      if (moreMenuOverlay.style.display === 'block') {
          moreMenuOverlay.style.display = 'none';
      } else {
          moreMenuOverlay.style.display = 'block';
      }
      break;      
    }
    default:
      break;
  }
}

        
//////////////////////////////////////////////////////////////////////////////////
// More (three-dots) Popup Menu stuff
var moreMenuOverlay = document.getElementById('moreMenuOverlay');

function handleMoreAction(action) {
  numericList.style.display = 'none';
  alphabeticList.style.display = 'none';
  bookmarkListContainer.style.display = 'none';
  numericListSidebar.style.display = 'none';
  alphabeticListSidebar.style.display = 'none';  
  moreMenuOverlay.style.display = 'none';
    
  switch(action) {
    case 'import':
      showToast("Import songs coming soon");
      break;
    case 'share':
      if (navigator.share) {
        navigator.share({ title: 'Piano Book', url: window.location.href });
      }
      break;
    case 'settings':
      showToast("Settings coming soon");
      break;
    case 'help':
      swiper.virtual.removeAllSlides();
      swiper.virtual.slides = ALPHABETIC_PAGES;  // populate swiper with ALPHABETIC_PAGES (default)  
      currentListPages = ALPHABETIC_PAGES;
      swiper.virtual.update();    
      swiper.slideTo(0, 0); // jump to About page
      break;
  }
}

function closeMoreMenu() {
    moreMenuOverlay.style.display = 'none';
}


//////////////////////////////////////////////////////////////////////////////////
// Initialize Swiper
var swiper = new Swiper(".swiper", {
    zoom: {
        maxRatio: 5,
        minRatio: 1,
        toggle: false // DISABLE Double-Tap Zoom (Crucial for Long Press)
    },
    grabCursor: true,
    speed: 500,
    virtual: {
      renderSlide: function (title, index) {
        /*  <div> format
        <div class="swiper-slide">
          <div class="swiper-zoom-container">
            <img src="songsheets/1 Praise to the Lord.png">
          </div>
        </div>
        */
        const swiper_slide = document.createElement('div');
        swiper_slide.className = 'swiper-slide';
        const swiper_zoom = document.createElement('div');
        swiper_zoom.className = 'swiper-zoom-container';
        const img = document.createElement('img');
        img.src = `songsheets/${title}.png`;
        img.alt = title;
        img.dataset.title = title;  // IMPORTANT: Store the title here so the Wrapper can find it later
        //img.style.width = '100%';
        //img.style.height = 'auto';
        swiper_zoom.appendChild(img);
        swiper_slide.appendChild(swiper_zoom);
        return swiper_slide;
    }
  }
});

swiper.virtual.slides = currentListPages;  // populate swiper with the currentListPages
//swiper.virtual.slides = NUMERIC_PAGES;  // populate swiper with NUMERIC_PAGES (default)
//swiper.virtual.slides = ALPHABETIC_PAGES;  // populate swiper with ALPHABETIC_PAGES (default)  
//swiper.update();
swiper.virtual.update();

// After adding the slides, you MUST do a swiper update
// The Swiper MUST be created here AFTER adding the slides
// If created BEFORE then must do
// swiper.update();

/*
const slide = document.createElement('div');
slide.className = 'swiper-slide';

const img = document.createElement('img');
img.src = 'songsheets/SomeSong.png';
slide.appendChild(img);

// Optional: Add your long press handler
slide.addEventListener('touchstart', ...);

swiper.appendSlide(slide.outerHTML);

swiper.appendSlide('<div class="swiper-slide">New Slide</div>');
swiper.prependSlide('<div class="swiper-slide">First Slide</div>');
swiper.addSlide(3, '<div class="swiper-slide">Slide at index 3</div>');
swiper.removeSlide(3);
swiper.removeSlide([2, 4, 6]);
swiper.removeAllSlides();

*/

//////////////////////////////////////////////////////////////////////////////////
// Lists stuff
// Create the Numeric and Alphabetic lists
var numericList = document.getElementById('numericList');
var alphabeticList = document.getElementById('alphabeticList');
var bookmarkList = document.getElementById('bookmarkList');
var bookmarkListContainer = document.getElementById('bookmarkList-container');
var numericListSidebar = document.getElementById('numericListSidebar');
var alphabeticListSidebar = document.getElementById('alphabeticListSidebar');

/*
NUMERIC_INDEX.forEach((title, index) => {
  const item = document.createElement('div');
  item.className = 'list-item';
  item.textContent = title;
  
  // this is for single digit
	//const firstChar = title.charAt(0);
	//item.setAttribute('data-group-numeric', firstChar);
 
  // The group ten or hundred below must match the code in createFastScroll function
  const songNumber = parseInt(title.match(/^\d+/)[0], 10);
  // this is for increments of 10
  const groupTen = Math.floor(songNumber / 10) * 10;
  item.setAttribute('data-group-numeric', groupTen);
  // this is for increments of 100
  //const groupHundred = Math.floor(songNumber / 100) * 100;
  //item.setAttribute('data-group-numeric', groupHundred);

  let longpressTimer = null;
  let longPressed = false;
  
  item.addEventListener('click', () => {  // do this when list item is clicked
    if (longPressed) {
      // skip normal click if it was a long press
      longPressed = false;
      return;
    }
    stopAudio();    // stop audio if it is currently playing
    closeSearch();  // clear search bar if currently being displayed
    numericList.style.display = 'none'; // hide list after selection
		numericListSidebar.style.display = 'none';
    //console.log('Numeric index. Turning to page:', index, 'Total slides:', swiper.slides.length);

    // find index of page in NUMERIC_PAGES
    const page_index = NUMERIC_PAGES.findIndex(name => name.includes(title));
    // update swiper pages
    swiper.virtual.removeAllSlides();
    swiper.virtual.slides = NUMERIC_PAGES;
    swiper.virtual.update();
    swiper.slideTo(page_index, 0);

  });
  
  // start long press
  const startPress = () => {
    longPressed = false;
    longpressTimer = setTimeout(() => {
      longPressed = true;
      showAddBookmarkMenu(title);   // show add bookmark menu
    }, 500); // long press threshold in ms
  };

  // cancel long press
  const cancelPress = () => {
    clearTimeout(longpressTimer);
    longpressTimer = null;
  };

  // bind events
  item.addEventListener('mousedown', startPress);
  item.addEventListener('touchstart', (e) => {
    e.preventDefault();   // Prevent system context menu
    startPress(e);
  }, {passive: false});
  item.addEventListener('touchmove', () => {  // cancel longpress if started to move
    clearTimeout(longpressTimer);
    longpressTimer = null;
  });

  item.addEventListener('mouseup', cancelPress);
  item.addEventListener('mouseleave', cancelPress);
  item.addEventListener('touchend', cancelPress);
  item.addEventListener('touchcancel', cancelPress);
  
  numericList.appendChild(item);
});
*/


ALPHABETIC_INDEX.forEach((title, index) => {
  const item = document.createElement('div');
  item.className = 'list-item';
  item.textContent = title;
  
  const firstChar = title.charAt(0).toUpperCase();
  item.setAttribute('data-group-alphabetic', firstChar);

  let longpressTimer = null;
  let isLongPress = false;
  let isScrolling = false;
  let startX = 0;
  let startY = 0;

  // selected an item in the list, so display the song
  const handleItemSelect = () => {
    stopAudio();
    closeSearch();  // clear search bar if currently being displayed
    alphabeticList.style.display = 'none'; 
    alphabeticListSidebar.style.display = 'none';

    // find index of page in ALPHABETIC_PAGES
    let page_index = ALPHABETIC_PAGES.findIndex(name => name.includes(title));

    // the following is used for the Hymnal songs with song numbers. Don't need for Piano Book
    if (page_index === -1) {   // true if there's a number at the end
//console.log("-----------page_index=",page_index);
      // convert title from ALPHABETIC_INDEX (number at the end) format to ALPHABETIC_PAGES (number at the beginning) format
      const pn = title.substring(title.lastIndexOf(' ')); // extract the last word at the end
      let converted_title = (pn + " " + title.substring(0, title.lastIndexOf(" "))).trim();
//console.log("name=",name," converted_title=",converted_title);
      
      page_index = ALPHABETIC_PAGES.findIndex(name => name.includes(converted_title));
    }
    
    if (page_index !== -1) {
      swiper.virtual.removeAllSlides();
      swiper.virtual.slides = ALPHABETIC_PAGES;
      swiper.virtual.update();
      swiper.slideTo(page_index, 0);
    }
  };

  const startPress = (e) => {
    // Record starting position to check for movement "slop"
    const touch = e.touches ? e.touches[0] : e;
    startX = touch.clientX;
    startY = touch.clientY;
    
    isLongPress = false;
    isScrolling = false;
    //if (e.cancelable) e.preventDefault();
    e.stopPropagation();

    longpressTimer = setTimeout(() => {
      // --- LONG PRESS ADD BOOKMARK LOGIC ---
      isLongPress = true;
      // Convert "Joyful, Joyful, We Adore Thee 12" to "12 Joyful, Joyful, We Adore Thee"
      const match = title.match(/^(.*)\s+(\d+)$/);
      const formattedTitle = match ? `${match[2]} ${match[1]}` : title;
      showAddBookmarkMenu(formattedTitle);
    }, 600); // Slightly longer for better reliability
  };

  const endPress = (e) => {
    clearTimeout(longpressTimer);
    if (!isLongPress && !isScrolling) {
      // --- CLICK DISPLAY SONG LOGIC ---
      handleItemSelect();
    }
    isLongPress = false;
    isScrolling = false;
  };

  const moveHandler = (e) => {
    if (!longpressTimer && !isScrolling) return;
    
    // Check if the finger moved more than 10px (the "slop")
    const touch = e.touches ? e.touches[0] : e;
    const moveX = Math.abs(touch.clientX - startX);
    const moveY = Math.abs(touch.clientY - startY);
    
    // If we move more than 10px, it's a scroll/swipe, not a tap
    if (moveX > 10 || moveY > 10) {
      isScrolling = true; // Mark as scrolling
      clearTimeout(longpressTimer);
      longpressTimer = null;
    }
  };

  const cancelPress = () => {
    clearTimeout(longpressTimer);
    longpressTimer = null;
    isLongPress = false;
    isScrolling = false;
  };

  // --- BINDING ---
  item.addEventListener('contextmenu', (e) => e.preventDefault());

  // Mouse
  item.addEventListener('mousedown', startPress);
  item.addEventListener('mouseup', endPress);
  item.addEventListener('mouseleave', cancelPress);

  // Touch
  // use passive: false to disable system from handling the touches
  // We will handle the touches in startPress and endPress
  item.addEventListener('touchstart', startPress, { passive: false });
  item.addEventListener('touchend', endPress, { passive: false });
  item.addEventListener('touchmove', moveHandler, { passive: false });
  item.addEventListener('touchcancel', cancelPress, { passive: false });

  // add item to list
  alphabeticList.appendChild(item);
});


//////////////////////////////////////////////////////////////////////////////////
// FastScroll
function createFastScroll(sidebarId, listId, dataAttribute, itemsArray) {
  const sidebar = document.getElementById(sidebarId);
  const list = document.getElementById(listId);
  const container = document.querySelector('.songsheet-container'); 
  let isDragging = false; 

  let bubble = document.getElementById(sidebarId + '-bubble');
  if (!bubble) {
    bubble = document.createElement('div');
    bubble.id = sidebarId + '-bubble';
    bubble.className = 'fast-scroll-bubble';
    container.appendChild(bubble);
  }

  let groups;
  if (sidebarId === 'numericListSidebar') {
    // Logic for NumericList
    const numbers = itemsArray.map(title => {
        const match = title.match(/^\d+/);  // Extract the leading number
        return match ? parseInt(match[0], 10) : null;
    }).filter(n => n !== null);
    // The group ten or hundred below must match the code in NUMERIC_INDEX.forEach((title, index) => {
    // Create increments of 10 (0, 10, 20...)
    const increments = numbers.map(n => Math.floor(n / 10) * 10);
    // Create increments of 100 (0, 100, 200...)
    // const increments = numbers.map(n => Math.floor(n / 100) * 100);
    groups = [...new Set(increments)].sort((a, b) => a - b);    
  } else {
    // logic for AlphabeticList (A, B, C...)
    groups = [...new Set(itemsArray.map(title => title.charAt(0).toUpperCase()))];
  }
  groups.sort();

  sidebar.innerHTML = '';
  groups.forEach(label => {
    const div = document.createElement('div');
    div.className = 'fast-scroll-item';
    div.innerText = label;
    div.dataset.target = label;
    sidebar.appendChild(div);
  });

  const handleScroll = (e) => {
    if (!isDragging) return;

    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const sidebarRect = sidebar.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    // 1. Get the boundaries of the ACTUAL labels (the first and last letter)
    const firstChild = sidebar.firstElementChild.getBoundingClientRect();
    const lastChild = sidebar.lastElementChild.getBoundingClientRect();

    // 2. Calculate the distance relative to the first label's top
    // and the total height from the top of the first to the bottom of the last
    const labelAreaTop = firstChild.top;
    const labelAreaHeight = lastChild.bottom - firstChild.top;

    let relativeY = clientY - labelAreaTop;
    
    // 3. Calculate the percentage within the ACTIVE label area
    const percent = Math.max(0, Math.min(relativeY / labelAreaHeight, 0.99));
    const index = Math.floor(percent * groups.length);
    const char = groups[index];

    if (char) {
      bubble.innerText = char;  // Update Bubble Text

      // 4. Position the Bubble relative to the container
      let bubbleY = clientY - containerRect.top;
      bubbleY = Math.max(30, Math.min(bubbleY, containerRect.height - 30));
      // Show Bubble Logic
      bubble.classList.add('show');
      bubble.style.transform = `translateY(${bubbleY - 30}px)`;

      // 5. Scroll the list
      const targetListItem = list.querySelector(`.list-item[${dataAttribute}="${char}"]`);
      if (targetListItem) {
        targetListItem.scrollIntoView({
          behavior: 'auto',
          block: 'start'
        });
      }
    }

    if (e.cancelable) e.preventDefault();
  };

  const startDragging = (e) => {
    isDragging = true;
    closeSearch();  // clear search bar if currently being displayed
    handleScroll(e);
  };

  const stopDragging = () => {
    isDragging = false;
    bubble.classList.remove('show');
  };

  // --- Sidebar Listeners (Initiate) ---
  sidebar.addEventListener('mousedown', startDragging);
  sidebar.addEventListener('touchstart', (e) => {
    startDragging(e);
  }, { passive: false });

  // --- Window Listeners (Global Tracking) ---
  // This allows the drag to continue even if the finger leaves the 30px sidebar
  window.addEventListener('mousemove', (e) => { 
    if (isDragging) handleScroll(e); 
  });
  
  window.addEventListener('touchmove', (e) => { 
    if (isDragging) handleScroll(e); 
  }, { passive: false });

  window.addEventListener('mouseup', stopDragging);
  window.addEventListener('touchend', stopDragging);
  window.addEventListener('touchcancel', stopDragging);
}



// Initialize the sidebars
// (Make sure NUMERIC_INDEX and ALPHABETIC_INDEX are loaded before running this)
//createFastScroll('numericListSidebar', 'numericList', 'data-group-numeric', NUMERIC_INDEX);
createFastScroll('alphabeticListSidebar', 'alphabeticList', 'data-group-alphabetic', ALPHABETIC_INDEX);


//////////////////////////////////////////////////////////////////////////////////
// Handle gestures for the Add Bookmark menu popup window
const swiperWrapper = document.querySelector('.swiper-wrapper');
const addBookmarkMenuOverlay = document.getElementById('addBookmarkMenuOverlay');
let longPressTimer = null;
let startX = 0;
let startY = 0;

// Handle longpress on songsheet to show add bookmark popup window
swiperWrapper.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) {	 // Ignore multi-touch
    clearTimeout(longPressTimer);
    longPressTimer = null;
    return;
  }
    if (swiper.zoom && swiper.zoom.scale > 1) { // Ignore when zoomed in
    clearTimeout(longPressTimer);
    longPressTimer = null;
    return;
  }
  // Prevent the browser's default "drag image" behavior 
  // which iPad often confuses with zooming
  if (e.target.tagName === 'IMG') {
    e.preventDefault();
  }

  addBookmarkMenuOverlay.style.display = 'none';	// Hide menu if it's already open

  startX = e.clientX;
  startY = e.clientY;
  
  longPressTimer = setTimeout(() => {    
    const index = swiper.activeIndex; // get the current active index
    const currentSongName = swiper.virtual.slides[index]; // Get the title string directly from your virtual slides data array
    if (currentSongName) {
      showAddBookmarkMenu(currentSongName); // show Add Bookmark popup window
    } else {
      // should never get here
      console.error("Could not find song title at index:", index);
    }
  }, 700); // longpress hold time
});

// Prevent Default Context Menu
swiperWrapper.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  return false;
});


// Touch Move (Cancel if swiping) for desktop
swiperWrapper.addEventListener('pointermove', (e) => {
  if (longPressTimer) {
    // If finger moves more than 10px, it's a swipe/pan, not a hold
    if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  }
});

// Touch Move (Cancel if swiping) for tablet
//// TODO Warning here: app.js:575 [Violation] Added non-passive event listener to a scroll-blocking 'touchmove' event. Consider marking event handler as 'passive' to make the page more responsive.
swiperWrapper.addEventListener('touchmove', (e) => {
  if (longPressTimer) {
    // If finger moves more than 10px, it's a swipe/pan, not a hold
    if (Math.abs(e.clientX - startX) > 10 || Math.abs(e.clientY - startY) > 10) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  }
});
//}, { passive: true });  // changed to this to stop the warning????

// Touch End (Cancel)
swiperWrapper.addEventListener('pointerup', () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
});

// Prevent longpress popup when vertical scroll in landscape mode
const container = document.querySelector('.songsheet-container');
container.addEventListener('scroll', () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
}, { passive: true });

// Go back to no zoom (1x) when device orientation change
window.addEventListener("orientationchange", () => {
  // Small delay ensures the browser has finished the rotation animation
  setTimeout(() => {
    if (swiper.zoom) {
      swiper.zoom.out();
    }
  }, 200);
});
    

//////////////////////////////////////////////////////////////////////////////////
// Add Bookmark Menu popup stuff
function saveBookmark(songname, folder) {
  // load existing bookmarks or null if none exists yet
  const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY) || "{}");
  // ensure the folder exists
  if (!bookmarks[folder]) {
    bookmarks[folder] = [];
  }
  bookmarks[folder].push(songname);
  // save back to localStorage
  localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));
  //console.log("bookmarks: "+localStorage.getItem(BOOKMARK_STORAGE_KEY));
}

function showAddBookmarkMenu(title) {
  // rawTitle could be "12 Joyful, Joyful, We Adore Thee10"
  // The regex /\d+$/ matches one or more digits at the very end of the string.
  // Result: "12 Joyful, Joyful, We Adore Thee"
  songname = title.replace(/\d+$/, ''); 
    
  addBookmarkMenuOverlay.style.display = "flex";  // show the bookmark popup
  // execution continues with the addBookmarkMenuOverlay.addEventListener click events
}

// handle bookmark control button clicks
addBookmarkMenuOverlay.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const folder = e.target.dataset.folder;
    if (folder !== "Cancel") {
      //alert(`Added ${songname} to ${folder}`);
      saveBookmark(songname, folder);
      showToast(`${songname} added to ${folder}`);
    }
    addBookmarkMenuOverlay.style.display = "none"; // hide popup
  }
  // clicking outside popup also closes
  if (e.target === addBookmarkMenuOverlay) {
    addBookmarkMenuOverlay.style.display = "none";
  }
});
    


//////////////////////////////////////////////////////////////////////////////////
// Bookmark List stuff
let currentBookmarkFolder = "Folder 1";

// Disable system context menu (Download/Share) on bookmark folder tabs
document.addEventListener('contextmenu', function(e) {
    if (e.target.classList.contains('tab-btn')) {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }
}, false);

// Bookmark folder tabs switching logic
function onTabPress(folderId) {
  const tabs = document.querySelectorAll('.tab-btn');
  tabs.forEach((tab, index) => {
    if (index === folderId - 1) {
      tab.classList.add('active');
      currentBookmarkFolder = tab.innerText; // "Folder 1", "Folder 2", etc.
    } else {
      tab.classList.remove('active');
    }
  });

  createBookmarkList(); // Re-populate the list for the newly selected folder
}


///// Bookmark List - 
///// Part A: Structure the List
function createBookmarkList() {
  // retrieve bookmark folder items from local storage
  const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY) || "{}");
  const currentBookmarkFolderItems = bookmarks[currentBookmarkFolder] || [];

  bookmarkList.innerHTML = '';

  // check for bookmark list empty
  if (currentBookmarkFolderItems.length === 0) {
    if (currentBookmarkFolder == "My Songs") {
      bookmarkList.innerHTML = `<div style="padding: 20px; text-align: center; color: #888;">My Songs feature coming soon</div>`;
    } else {
      //bookmarkList.innerHTML = `<div style="padding: 20px; text-align: center; color: #888;">No bookmarks in ${currentBookmarkFolder}</div>`;
      bookmarkList.innerHTML = `<div style="padding: 20px; text-align: center; color: #888;">Long press song or index to add bookmark</div>`;
    }
    return;
  }

  /////////////////////////////////////////////////////////////////////////
  // Create the list dynamically
  // The format for each <li> item is:
  //  <li class="swipe-item">
  //  <div class="swipe-background">
  //    <img src="trash.png" alt="Trash"/>
  //  </div>
  //  <div class="swipe-content">
  //    Item 1
  //    <img class="drag-handle" src="drag.png" alt="Drag"/>
  //  </div>
  //  </li>

  currentBookmarkFolderItems.forEach((songTitle, folderIndex) => {
    const li = document.createElement('li');
    li.className = 'swipe-item';
    li.dataset.name = songTitle;
    li.dataset.index = folderIndex;

    li.innerHTML = `
      <div class="swipe-background">
        <img src="icons/ic_trash.png" alt="Trash">
      </div>
      <div class="swipe-content">
        <span class="bookmark-text">${songTitle}</span>
        <img class="drag-handle" src="icons/ic_drag.png" alt="Drag" draggable="false">
      </div>
    `;

    bookmarkList.appendChild(li);
  });
}

// Prevent browser default popup menu to save/share/open image when long press on drag handle
bookmarkList.addEventListener('contextmenu', (e) => {
  if (e.target.closest('.drag-handle')) {
    e.preventDefault(); // block long-press image menu
  }
});

///// Logic to update swiper and display the songsheet when a bookmark item is clicked
function handleBookmarkSelect(songTitle, folderIndex, folderItems) {
    stopAudio();
    bookmarkListContainer.style.display = 'none';

    const expandedFolderList = [];
    folderItems.forEach(title => {
        // const pages = NUMERIC_PAGES.filter(p => p.startsWith(title) && p.slice(title.length).match(/^\d*$/));
        const pages = ALPHABETIC_PAGES.filter(p => p.startsWith(title) && p.slice(title.length).match(/^\d*$/));
        expandedFolderList.push(...pages);
    });
    
    currentListPages = expandedFolderList;
    swiper.virtual.removeAllSlides();
    swiper.virtual.slides = expandedFolderList;
    swiper.virtual.update();

    let slideToIndex = 0;
    for (let i = 0; i < folderIndex; i++) {
        const prevTitle = folderItems[i];
        // slideToIndex += NUMERIC_PAGES.filter(p => p.startsWith(prevTitle) && p.slice(prevTitle.length).match(/^\d*$/)).length;
        slideToIndex += ALPHABETIC_PAGES.filter(p => p.startsWith(prevTitle) && p.slice(prevTitle.length).match(/^\d*$/)).length;
    }
    swiper.slideTo(slideToIndex, 0);
}

//////////////////////////////////////////////////////////////////////////////////
///// Bookmark List - 
///// Part B: The Gesture Handlers for the bookmark list items
// setup touch and mouse actions for swipe to delete and drag to reorder
let swipeStartX = 0;
let swipeStartY = 0;
let offsetY = 0;

let isHorizontal = null;
let swipeItem = null;
let swipeContent = null;
let isSwiping = false;
const swipeThreshold = 100; //250; // how much to swipe
let lastDeletedItem = null; // for undo deleted item

let dragItem = null;
let dragContent = null;
let dragStartY = 0;
let dragStartTop = 0;
let placeholder = null;

// For scrolling list when reordering
let autoScrollDirection = 0;   // -1 = up, +1 = down, 0 = none
let autoScrollRAF = null;      // requestAnimationFrame id

let longpressTimeout = null;   // check for long press on an item
let longPressed = false;       // flag for whether it is a long or short press
let shortPressHandled = false; // flag for whether a short press has been handled

// Helper functions to get the touch and mouse coordinates
function getClientX(e) {
  if (e.touches && e.touches.length > 0) {
    return e.touches[0].clientX;        // ongoing touch
  } else if (e.changedTouches && e.changedTouches.length > 0) {
    return e.changedTouches[0].clientX; // touch that changed
  } else if (e.clientX !== undefined) {
    return e.clientX;                   // mouse event
  }
  return 0;
}

function getClientY(e) {
  if (e.touches && e.touches.length > 0) {
    return e.touches[0].clientY;        // ongoing touch
  } else if (e.changedTouches && e.changedTouches.length > 0) {
    return e.changedTouches[0].clientY; // touch that changed
  } else if (e.clientY !== undefined) {
    return e.clientY;                   // mouse event
  }
  return 0;
}

/////////////////////////////////////////////////////////////////////////
// Bookmark List - Swipe to delete item stuff

// onSwipeStart
function onSwipeStart(e) {
  // if (!e.target.closest('.swipe-item')) return;  // might need this for the single-click to work.

  swipeContent = swipeItem?.querySelector('.swipe-content');
  swipeStartX = getClientX(e);
  swipeStartY = getClientY(e);
  isHorizontal = null;
  isSwiping = false;
  swipeContent.style.transition = 'none';
  
  longPressed = false;
  
  // check for long press of item
  longpressTimeout = setTimeout(() => {
    longPressed = true;
    addBookmark();
    alert("Long pressed "+swipeItem.dataset.name);
    }, 400);
    
} // end onSwipeStart

// onSwipeMove
function onSwipeMove(e) {
  clearTimeout(longpressTimeout);   // clear longpress timeout
  const currentX = getClientX(e);
  const currentY = getClientY(e);
  const diffX = currentX - swipeStartX;
  const diffY = currentY - swipeStartY;

  // Determine horizontal or vertical swipe direction if not yet decided
  if (isHorizontal === null) {
    if (Math.abs(diffX) > Math.abs(diffY)) {
      isHorizontal = true;   // horizontal swipe → lock vertical scroll
      isSwiping = true;
    } else if (Math.abs(diffX) < Math.abs(diffY)) {
      isHorizontal = false;  // vertical scroll → lock horizontal swipe
    } else {
      return;
    }
  }
  
  if (isHorizontal) {
    e.preventDefault(); // prevent vertical scroll. MUST be before anything else
    // Horizontal swipe allowed (only left since if swiping right diffX is positive and the Math.min will return 0 to not do any translate)
    const translateX = Math.min(0, diffX);
    swipeContent.style.transform = `translateX(${translateX}px)`;
  } else {
    // Vertical scroll allowed → horizontal swipe disabled
    // by not doing the transform = translateX line
    // Do nothing, let browser do vertical scroll
  }
} // end onSwipeMove

// onSwipeEnd   
function onSwipeEnd(e) {
  clearTimeout(longpressTimeout); // stop the longpressTimeout timer
  shortPressHandled = false;
  
  const item = swipeItem;
  const content = swipeContent;
  //const currentX = e.changedTouches[0].clientX;
  const currentX = getClientX(e);
  const diffX = currentX - swipeStartX;

  content.style.transition = 'transform 0.2s ease-out';

  if (isHorizontal && diffX < -swipeThreshold) {
    // Only delete if it was a horizontal swipe and greater than the threshold
    content.style.transform = 'translateX(-100%)';

    content.addEventListener('transitionend', function onSlide(ev) {
      if (ev.propertyName !== 'transform') return;
      content.removeEventListener('transitionend', onSlide);

      // Collapse outer <li>, i.e. animate shifting the items up
      item.classList.add('shrinking');
      item.addEventListener('transitionend', function onCollapse(ev2) {
        if (ev2.propertyName !== 'height') return;
        item.removeEventListener('transitionend', onCollapse);
        
        // delete item from local storage
        const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY) || "{}");
        const folderItems = bookmarks[currentBookmarkFolder] || [];
        // Find the index of the item to remove
        // We use the dataset index we set in createBookmarkList
        const songNameToRemove = item.dataset.name; // save the song name
        const indexToRemove = parseInt(item.dataset.index); // save the index of song
        if (indexToRemove > -1) {
          folderItems.splice(indexToRemove, 1); // Remove from the array
          bookmarks[currentBookmarkFolder] = folderItems; // Update the folder
          localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks)); // Save back
        }            
         
        // save the deleted item for undo
        lastDeletedItem = {
          item: item,
          parent: item.parentNode,
          nextSibling: item.nextSibling,
          name: songNameToRemove,
          index: indexToRemove
        };
        
        item.remove();      // remove item from DOM
        createBookmarkList(); // recreate the bookmark list
        showUndoToast(); // show toast for undo
      });
    }, { once: true });

  } else {
    // Snap back if not a horizontal swipe or not far enough
    content.style.transform = 'translateX(0)';
    
    const tapThreshold = 10;
      if (!longPressed && !isSwiping && Math.abs(diffX) < tapThreshold) {
      e.preventDefault();   // 🚫 block the synthetic click
      e.stopPropagation();  // 🚫 block bubbling
      if (!shortPressHandled) {
        // item click detected. Display songsheet
        shortPressHandled = true;
        //alert("Short press " + swipeItem.dataset.name);
        // 1. Retrieve the parameters from the item's dataset
        const songTitle = swipeItem.dataset.name;
        const folderIndex = parseInt(swipeItem.dataset.index);

        // 2. Retrieve the folderItems list from localStorage
        const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY) || "{}");
        const folderItems = bookmarks[currentBookmarkFolder] || [];

        // 3. Call the selection function
        if (songTitle && folderItems.length > 0 && !isBookmarkListScrolling) {
          handleBookmarkSelect(songTitle, folderIndex, folderItems);
        }
        
      }
    }

  }

  // Reset gesture tracking
  swipeItem = null;
  swipeContent = null;
  isHorizontal = null;
  isSwiping = false;
} // end onSwipeEnd


/////////////////////////////////////////////////////////////////////////
// Bookmark List - Drag to reorder item stuff

// for auto scrolling the list when drag item to top or bottom
function autoScrollLoop() {
  if (autoScrollDirection !== 0) {
    const speed = 8; // px per frame, tweak for smoothness
    bookmarkList.scrollTop += autoScrollDirection * speed;
    autoScrollRAF = requestAnimationFrame(autoScrollLoop);
  }
}

// optional for enhance visual smooth slide when dragging
function animateReorder(firstRects) {
  const items = Array.from(bookmarkList.querySelectorAll('.swipe-item'))
                     .filter(el => el !== dragContent && el !== placeholder);

  items.forEach(el => {
    const first = firstRects.get(el);
    if (!first) return;

    const last = el.getBoundingClientRect();
    const dy = first.top - last.top;
    if (!dy) return;

    // Establish the inverted start state without animating…
    const prevTransition = el.style.transition;
    el.style.transition = 'none';
    el.style.transform = `translateY(${dy}px)`;

    // Force a reflow so the browser takes the inverted state as the start frame
    el.offsetHeight; // <- don't remove

    // Restore transition (so transform back to 0 animates), then go to final
    el.style.transition = prevTransition; // '' => use CSS rule with transform 180ms
    el.style.transform = '';
  });
}


let dragStartOffsetHold = 0; 

// onDragStart()
function onDragStart(e) {
  if (e.cancelable) e.preventDefault();
  dragContent = dragItem.closest('.swipe-item');
  if (!dragContent) return;

  const rect = dragContent.getBoundingClientRect();
  
  // 1. Capture where on the item the user grabbed (the offset from the top of the item)
  dragStartOffsetHold = getClientY(e) - rect.top;

  // 2. Placeholder setup
  placeholder = document.createElement('li');
  placeholder.className = 'swipe-item';
  placeholder.style.height = rect.height + 'px';
  dragContent.parentNode.insertBefore(placeholder, dragContent.nextSibling);

  // 3. Move to body
  document.body.appendChild(dragContent);

  // 4. Set fixed positioning to ignore page-level scrolling
  dragContent.style.position = 'fixed';
  dragContent.style.left = rect.left + 'px';
  dragContent.style.top = rect.top + 'px';
  dragContent.style.width = rect.width + 'px';
  dragContent.style.zIndex = '2000';
  dragContent.style.pointerEvents = 'none';
  dragContent.style.transition = 'none';

  window.addEventListener('touchmove', onDragMove, { passive: false });
  window.addEventListener('touchend', onDragEnd, { passive: false });
} // end onDragStart()

// onDragMove()
function onDragMove(e) {
  if (!dragContent) return;
  if (e.cancelable) e.preventDefault();

  const clientY = getClientY(e);
  const listRect = bookmarkList.getBoundingClientRect();

  // The top boundary is the top of the bookmarkList. 
  // We don't allow the item's top to go higher than the top of the bookmarkList listRect.top
  let newTop = clientY - dragStartOffsetHold;
  if (newTop < listRect.top) {
      newTop = listRect.top;
  }
  // -----------------------

  dragContent.style.top = newTop + 'px';

  // Autoscroll logic (only scroll when finger is near edges of the list)
  const edgeThreshold = 40;
  if (clientY < listRect.top + edgeThreshold) {
    autoScrollDirection = -1;
  } else if (clientY > listRect.bottom - edgeThreshold) {
    autoScrollDirection = 1;
  } else {
    autoScrollDirection = 0;
  }

  // Only start the auto scroll loop if it isn't already running
  if (autoScrollDirection !== 0 && !autoScrollRAF) {
    autoScrollRAF = requestAnimationFrame(autoScrollLoop);
  } else if (autoScrollDirection === 0 && autoScrollRAF) {
    // Stop the loop if we are no longer at an edge
    cancelAnimationFrame(autoScrollRAF);
    autoScrollRAF = null;
  }

  // Insertion Logic
  const children = Array.from(bookmarkList.querySelectorAll('.swipe-item'))
                        .filter(ch => ch !== dragContent && ch !== placeholder);

  let inserted = false;
  for (const child of children) {
    const r = child.getBoundingClientRect();
    // Use the middle of the child to determine swap point
    if (clientY < r.top + r.height / 2) {
      bookmarkList.insertBefore(placeholder, child);
      inserted = true;
      break;
    }
  }

  if (!inserted) {
    bookmarkList.appendChild(placeholder);
  }
} // end onDragMove()


// onDragEnd()
function onDragEnd(e) {
  if (!dragContent) return;

  // Stop autoscroll
  autoScrollDirection = 0;
  if (autoScrollRAF) {
    cancelAnimationFrame(autoScrollRAF);
    autoScrollRAF = null;
  }

  // 1. Physically move the item in the DOM to the placeholder's spot
  bookmarkList.insertBefore(dragContent, placeholder);

  // 2. SAVE THE NEW ORDER TO LOCAL STORAGE
  // We filter to ensure only items with a 'name' dataset are saved
  const listItems = Array.from(bookmarkList.querySelectorAll('.swipe-item'));
  const newOrder = listItems
    .map(li => li.dataset.name)
    .filter(name => name !== undefined && name !== null && name !== "null"); // <-- CRUCIAL FILTER

  // Load current bookmarks
  const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY) || "{}");
  
  // Update the current folder
  bookmarks[currentBookmarkFolder] = newOrder;
  
  // Save back to localStorage
  localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));

  // 3. Reset styles
  dragContent.style.position = '';
  dragContent.style.left = '';
  dragContent.style.top = '';
  dragContent.style.width = '';
  dragContent.style.zIndex = '';
  dragContent.style.pointerEvents = '';
  dragContent.style.transition = '';

  // 4. Cleanup
  if (placeholder && placeholder.parentNode) placeholder.parentNode.removeChild(placeholder);
  placeholder = null;
  dragContent = null;
  dragItem = null;

  // 5. Refresh the list to clean up DOM and indices
  createBookmarkList();
} // end onDragEnd()

    
/////////////////////////////////////////////////////////////////////////
// Bookmark List - Touch event listeners

// for detecting scrolling of bookmark list
let bookmarkListStartY = 0;
let isBookmarkListScrolling = false;

// Touch start event
bookmarkList.addEventListener('touchstart', (e) => {
  // for detecting scrolling of list
  bookmarkListStartY = e.touches[0].clientY;
  isBookmarkListScrolling = false;
  
  // check for drag on handle
  dragItem = e.target.closest('.drag-handle');
  if (dragItem) {
    if (e.cancelable) e.preventDefault();   // block scroll right away
    e.stopPropagation();
    dragStartY = getClientY(e);
    onDragStart(e); // start drag immediately
    // make sure swipe is NOT initialized for this touch
    swipeItem = null;
    swipeContent = null;
    isHorizontal = null;
    return;
  }
  // check for swipe on item
  swipeItem = e.target.closest('.swipe-item');  // this will setup the swipe for the <li> item
  if (swipeItem) {
    onSwipeStart(e);
  }
}, { passive: false }); // end touchstart event

// Touch move event
bookmarkList.addEventListener('touchmove', (e) => {
  // for detecting scrolling of list
  // If we move more than 10px vertically, it's a list scroll
  if (Math.abs(e.touches[0].clientY - bookmarkListStartY) > 10) {
    isBookmarkListScrolling = true;
  }
  
  if (dragContent) {
    if (e.cancelable) e.preventDefault();   // block scroll right away
    onDragMove(e);
    return;
  }
  // check for swipe move
  if (swipeContent) {
    onSwipeMove(e);
  }
  // check for drag move
  
}, { passive: false }); // end touchmove event

// Touch end event
bookmarkList.addEventListener('touchend', (e) => {
  if (dragContent) {
    onDragEnd(e);
    // fully reset swipe state so nothing tries to "delete"
    swipeItem = null;
    swipeContent = null;
    isHorizontal = null;
    return; // ← block swipe end
  }

  //if (swipeItem && swipeContent && !isBookmarkListScrolling) {  // swipe up ok will not display the song but cannot swipe to delete with this line
  if (swipeItem && swipeContent) {  // swipe to delete ok but swipe up will display the song with this line
    onSwipeEnd(e);
  }
}); // end touchend event

bookmarkList.addEventListener('touchcancel', () => {
  clearTimeout(longpressTimeout);
});

/////////////////////////////////////////////////////////////////////////
// Bookmark List - Mouse event listeners
bookmarkList.addEventListener('mousedown', (e) => {
  // 1. Check for drag on handle
  dragItem = e.target.closest('.drag-handle');
  if (dragItem) {
    e.preventDefault(); 
    e.stopPropagation();
    dragStartY = getClientY(e);
    onDragStart(e);

    // Attach global listeners so drag continues even if mouse leaves the list
    window.addEventListener('mousemove', onMouseDragMove);
    window.addEventListener('mouseup', onMouseDragEnd);
    return;
  }

  // 2. Check for swipe on item (Desktop swipe simulation)
  swipeItem = e.target.closest('.swipe-item');
  if (swipeItem) {
    onSwipeStart(e);
    window.addEventListener('mousemove', onMouseSwipeMove);
    window.addEventListener('mouseup', onMouseSwipeEnd);
  }
});

// Helper: Global Mouse Drag Move
function onMouseDragMove(e) {
  if (dragContent) {
    onDragMove(e);
  }
}

// Helper: Global Mouse Drag End
function onMouseDragEnd(e) {
  if (dragContent) {
    onDragEnd(e);
  }
  // Clean up global listeners
  window.removeEventListener('mousemove', onMouseDragMove);
  window.removeEventListener('mouseup', onMouseDragEnd);
}

// Helper: Global Mouse Swipe Move
function onMouseSwipeMove(e) {
  if (swipeContent) {
    onSwipeMove(e);
  }
}

// Helper: Global Mouse Swipe End
function onMouseSwipeEnd(e) {
  if (swipeItem && swipeContent) {
    onSwipeEnd(e);
  }
  window.removeEventListener('mousemove', onMouseSwipeMove);
  window.removeEventListener('mouseup', onMouseSwipeEnd);
}

/////////////////////////////////////////////////////////////////////////
// Bookmark List - toast for undo delete
let toastTimeout = null;
function showUndoToast() {
  const toast = document.getElementById('undo-toast');
  toast.classList.add('show'); 
  
  // Clear any existing timer to prevent premature hiding
  if (toastTimeout) clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
    lastDeletedItem = null;
  }, 3000);
}

// RESTORE item when undo button is clicked
document.getElementById('undoBtn').addEventListener('click', (e) => {
  // 1. IMPORTANT: Prevent this click from bubbling up to lists behind the toast
  e.stopPropagation();

  if (lastDeletedItem) {
    // 2. Update Local Storage Data first
    const bookmarks = JSON.parse(localStorage.getItem(BOOKMARK_STORAGE_KEY) || "{}");
    const folderItems = bookmarks[currentBookmarkFolder] || [];
    
    // Insert the name back at the stored index
    folderItems.splice(lastDeletedItem.index, 0, lastDeletedItem.name);
    
    bookmarks[currentBookmarkFolder] = folderItems;
    localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmarks));

    // 3. Refresh the UI from the fresh data
    // This is safer than manual DOM insertion as it resets all data-index values correctly
    createBookmarkList();

    lastDeletedItem = null;
  }

  // 4. Hide Toast immediately
  clearTimeout(toastTimeout);
  document.getElementById('undo-toast').classList.remove('show');
});

    
// 7. PWA / Wake Lock Logic (Optional placeholder)
// ... (Your previous wake lock code goes here) ...

//////////////////////////////////////////////////////////////////////////////////
// Search stuff
const navIcons = document.getElementById('nav-icons');
const searchBarContainer = document.getElementById('search-bar-container');
const searchInput = document.getElementById('searchInput');
const searchList = document.getElementById('searchList');

searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    
    // Hide standard lists when searching
    numericList.style.display = 'none';
    alphabeticList.style.display = 'none';
    bookmarkListContainer.style.display = 'none';
    numericListSidebar.style.display = 'none';
    alphabeticListSidebar.style.display = 'none';

    if (query === "") {
        searchList.style.display = 'none';
        return;
    }

    const filteredSongs = ALPHABETIC_INDEX.filter(title => 
        title.toLowerCase().includes(query)
    );

    renderSearchList(filteredSongs);
});


function renderSearchList(songs) {
  searchList.innerHTML = '';
  searchList.style.display = 'block';
  
  adjustSearchListHeight(); // Adjust list height whenever results change

  if (songs.length === 0) {
    searchList.innerHTML = '<div style="padding:20px; color:#888; text-align:center;">No matching songs found</div>';
    return;
  }
  // only one matching song so just jump to it
  if (songs.length === 1) {
    const title = songs[0];
    closeSearch();
    jumpToSong(title);
    return;
  }

  songs.forEach((title) => {
    const item = document.createElement('div');
    item.className = 'list-item';
    item.textContent = title;

    // --- LONG PRESS ADD BOOKMARK LOGIC ---
    let longpressTimer = null;
    let isLongPress = false;
    let isScrolling = false;
    let startX = 0;
    let startY = 0;

    const startPress = (e) => {
      const touch = e.touches ? e.touches[0] : e;
      startX = touch.clientX;
      startY = touch.clientY;
      
      isLongPress = false;
      isScrolling = false;
      e.stopPropagation();

      longpressTimer = setTimeout(() => {
        isLongPress = true;
        // Format title for bookmark menu if needed
        const match = title.match(/^(.*)\s+(\d+)$/);
        const formattedTitle = match ? `${match[2]} ${match[1]}` : title;
        showAddBookmarkMenu(formattedTitle);
      }, 600);
    };

    const moveHandler = (e) => {
      if (!longpressTimer && !isScrolling) return;
      
      const touch = e.touches ? e.touches[0] : e;
      const moveX = Math.abs(touch.clientX - startX);
      const moveY = Math.abs(touch.clientY - startY);
      
      // If finger moves more than 10px, it's a scroll, kill the timer
      if (moveX > 10 || moveY > 10) {
        isScrolling = true;
        clearTimeout(longpressTimer);
        longpressTimer = null;
      }
    };

    const endPress = (e) => {
      clearTimeout(longpressTimer);
      // ONLY jump if it's a clean tap (no longpress, no scroll)
      if (!isLongPress && !isScrolling) {
        jumpToSong(title);
        closeSearch();
      }
      isLongPress = false;
      isScrolling = false;
    };

    const cancelPress = () => {
      clearTimeout(longpressTimer);
      longpressTimer = null;
      isLongPress = false;
      isScrolling = false;
    };

    // --- BINDING ---
    item.addEventListener('contextmenu', (e) => e.preventDefault());

    item.addEventListener('touchstart', startPress, { passive: false });
    item.addEventListener('touchmove', moveHandler, { passive: false });
    item.addEventListener('touchend', endPress, { passive: false });
    item.addEventListener('touchcancel', cancelPress, { passive: false });

    // Fallback for mouse users
    item.addEventListener('mousedown', startPress);
    item.addEventListener('mouseup', (e) => {
       if (e.pointerType === 'mouse' || !e.touches) endPress(e);
    });

    searchList.appendChild(item);
  });
}

function jumpToSong(title) {
    stopAudio();

    // Find index in ALPHABETIC_PAGES (Page 1 version)
    // Same logic as your reset-to-page-1: strip trailing numbers
    let baseName = title.replace(/\d+$/, '').trim();
    let pageIndex = ALPHABETIC_PAGES.findIndex(name => name.includes(baseName));
  
    if (pageIndex !== -1) {
        //swiper.virtual.removeAllSlides();
        //swiper.virtual.slides = ALPHABETIC_PAGES;
        //swiper.virtual.update();
        swiper.slideTo(pageIndex, 0);
        return true;
    }
    return false;
}

function closeSearch() {
  searchInput.value = ''; // Clear search
  searchBarContainer.style.display = 'none';
  searchList.style.display = 'none';
  navIcons.style.display = 'flex';
}

// to adjust the searchList height to accomodate the soft keyboard that pops up
function adjustSearchListHeight() {
    if (searchList.style.display === 'none') return;

    // Use the Visual Viewport API to get the actual visible height
    const vv = window.visualViewport;
    const menuHeight = 60; // Your #menu-bar height
    
    // Calculate the distance from the top of the menu to the top of the keyboard
    // vv.height is the height of the area NOT covered by the keyboard
    // vv.offsetTop handles cases where the page might have zoomed
    const availableHeight = vv.height - (vv.offsetTop + menuHeight);

    searchList.style.height = `${availableHeight}px`;
}

// Listen for viewport changes (keyboard appearing/disappearing)
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', adjustSearchListHeight);
    window.visualViewport.addEventListener('scroll', adjustSearchListHeight);
}

//////////////////////////////////////////////////////////////////////////////////
// Music Player stuff
const audio = document.getElementById("audio");
const playBtn = document.getElementById("btnPlay");
const pauseBtn = document.getElementById("btnPause");
const stopBtn = document.getElementById("btnStop");
const progressBar = document.getElementById("progressBar");
const elapsedTime = document.getElementById("elapsed");
const remainingTime = document.getElementById("remaining");
const audioFilenameDiv = document.getElementById("audioFilename");

let audiofileAvailable = false;
let playing = false;

// Format time from seconds to MM:SS
function formatTime(seconds) {
  seconds = Math.floor(seconds);
  let m = Math.floor(seconds / 60);
  let s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

// Update time display and progress bar
function updateTimeDisplay() {
  if (audio.duration) {
    elapsedTime.textContent = formatTime(audio.currentTime);
    remainingTime.textContent = formatTime(audio.duration - audio.currentTime);
    progressBar.max = audio.duration;
    progressBar.value = audio.currentTime;
  } else {
    elapsedTime.textContent = "0:00";
    remainingTime.textContent = "0:00";
    progressBar.max = 100;
    progressBar.value = 0;
  }
}

// Display the Music Player popup
function openMusicPlayer() {
  //musicPlayerIsOpen = true;
  document.getElementById('musicPlayerOverlay').classList.add('show');
  //document.getElementById('overlay').style.pointerEvents = 'auto'; // Enable interaction
  
  // get songname
  let songname = currentListPages[swiper.activeIndex];
  // remove the page number from the end of the name, e.g. the 2 from Serenade - Liszt2
  songname = songname.replace(/(2|3|4)$/, '');
  
  console.log("songname=",songname);
  
  if (!playing) {
    audio.src = "audios/"+songname+".mp3"; // Set the audio source when popup opens
    audio.load(); // Ensure the audio is ready for playback

    // Disable the controls initially
    playBtn.disabled = true;
    pauseBtn.disabled = true;
    stopBtn.disabled = true;
    progressBar.disabled = true;
    
    // Check if the file exists (after loading data)
    audio.onloadeddata = () => {
      //audiofileAvailable = true;
      audioFilenameDiv.textContent = songname;  // Display the song name
      updateTimeDisplay();  // Show the initial time remaining
      playBtn.disabled = false;
    };

    // If the file can't be loaded, show error
    audio.onerror = () => {
      //audiofileAvailable = false;
      audioFilenameDiv.textContent = "No audio file";  // Show error message
    };

  }
}


function closeMusicPlayer() {
  document.getElementById('musicPlayerOverlay').classList.remove('show');
}

// Detect Esc key to close the Music Player popup
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeMusicPlayer();
});

function playAudio() {
  audio.play();
  playBtn.disabled = true;
  pauseBtn.disabled = false;
  stopBtn.disabled = false;
  progressBar.disabled = false;
  playing = true;
}

function pauseAudio() {
  audio.pause();
  playBtn.disabled = false;
  pauseBtn.disabled = true;
}

function stopAudio() {
  audio.pause();
  audio.currentTime = 0;
  playBtn.disabled = false;
  pauseBtn.disabled = true;
  stopBtn.disabled = true;
  progressBar.disabled = true;
  updateTimeDisplay();
  playing = false;
}
/*
audio.addEventListener("loadeddata", () => {
  audiofileAvailable = true;
});

audio.addEventListener("loadedmetadata", () => {
  if (musicPlayerIsOpen && audiofileAvailable) {
    updateTimeDisplay();
  }
});

audio.addEventListener("error", () => {
  console.warn("Audio file not found or cannot be loaded.");
  audiofileAvailable = false;
});
*/


audio.addEventListener("timeupdate", () => {
  updateTimeDisplay();
});

progressBar.addEventListener("input", () => {
  audio.currentTime = progressBar.value;
});

// triggers when song has ended
audio.addEventListener("ended", () => {
  stopAudio();
});


//////////////////////////////////////////////////////////////////////////////////
// Toast message at bottom stuff
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = "show";
  setTimeout(() => {
    toast.className = toast.className.replace("show", "");
  }, 2500); // hide after 2.5s
}


        
//////////////////////////////////////////////////////////////////////////////////
// Service Worker stuff
async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register("sw.js");  // register the service worker
      console.log("Service Worker registered with scope:", reg.scope);
      /*
      reg.addEventListener('updatefound', () => {
        // A new service worker has appeared in reg.installing!
        let newSW = reg.installing;
        newSW.addEventListener('statechange', () => {
          switch(newSW.state) {
            case 'activated':
              console.log("SW in state activated");
              break;
            case 'installed':
              console.log("SW in state installed");
              break;
          }
        }); // end addEventListener statechange        
      }); // end addEventListener updatefound
      */
    } catch (error) {
      console.error("Service Worker registration failed:", error);
    } // end catch

    // refresh index.html after SW updated
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      console.log("Refresh page");
      window.location.reload();
    });

    } // end if ('serviceWorker' in navigator)
}

//registerServiceWorker();  // start the Service Worker

// Check for service worker updates every hour

setInterval(() => {
  //alert("Timer check for updates");
  console.log("Timer check for updates");
  navigator.serviceWorker.getRegistration().then(reg => {
    if (reg) reg.update();
  });
}, 24 * 60 * 60 * 1000); // 24 * 60 * 60 * 1000 every day

