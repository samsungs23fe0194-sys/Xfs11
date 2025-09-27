// ===== Firebase imports =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.24.0/firebase-app.js";
import { getFirestore, collection, addDoc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.24.0/firebase-firestore.js";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/9.24.0/firebase-storage.js";

// ===== Firebase config =====
const firebaseConfig = {
  apiKey: "AIzaSyD6aOLKca5tBvxDILySOnQABUbA563B6a0",
  authDomain: "xfirexff-cc285.firebaseapp.com",
  projectId: "xfirexff-cc285",
  storageBucket: "xfirexff-cc285.appspot.com",
  messagingSenderId: "69638953115",
  appId: "1:69638953115:web:09c454e0fd237062a10e3e",
  measurementId: "G-EYPT205J7D"
};

// ===== Initialize Firebase =====
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// ===== DOM elements =====
const playerForm = document.getElementById('add-player-form');
const playerList = document.getElementById('player-list');
const matchForm = document.getElementById('schedule-match-form');
const matchList = document.getElementById('match-list');

// ===== Player add logic =====
playerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('playerName').value;
  const role = document.getElementById('playerRole').value;
  const pic = document.getElementById('playerPic').files[0];

  if (name && role && pic) {
    // Upload pic to Firebase Storage
    const picRef = storageRef(storage, `players/${pic.name}`);
    await uploadBytes(picRef, pic);
    const picURL = await getDownloadURL(picRef);

    // Save player data to Firestore
    await addDoc(collection(db, "squad"), {
      name,
      role,
      picURL,
      createdAt: serverTimestamp()
    });

    playerForm.reset();
  }
});

// ===== Real-time squad listener =====
const squadCol = collection(db, "squad");
onSnapshot(squadCol, (snapshot) => {
  playerList.innerHTML = ""; // clear previous
  snapshot.docs.forEach(doc => {
    const data = doc.data();
    const playerCard = document.createElement('div');
    playerCard.className = 'player-card';
    playerCard.innerHTML = `
      <img src="${data.picURL}" alt="${data.name}">
      <h4>${data.name}</h4>
      <p>${data.role}</p>
    `;
    playerList.appendChild(playerCard);
  });
});

// ===== Match scheduler logic =====
matchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('matchTitle').value;
  const time = document.getElementById('matchTime').value;

  if (title && time) {
    const matchCard = document.createElement('div');
    matchCard.className = 'match-card';
    matchCard.innerHTML = `<h4>${title}</h4><p>${new Date(time).toLocaleString()}</p>`;
    matchList.appendChild(matchCard);
    matchForm.reset();

    // Optional: 10 min alert demo
    const matchTime = new Date(time);
    const now = new Date();
    const delay = matchTime - now - 10*60*1000;
    if (delay > 0) {
      setTimeout(() => {
        alert(`Practice now! Match "${title}" starts in 10 minutes.`);
      }, delay);
    }
  }
});