import { initializeApp } from 'firebase/app'
import { getStorage } from 'firebase/storage'

// These only name the Firebase project, so they are safe to ship to the browser.
const firebaseConfig = {
  apiKey: 'AIzaSyA3VHRbj4knFBXK3YVFdsr7xn2MvE1A0_E',
  authDomain: 'hotel-booking-app-2c070.firebaseapp.com',
  projectId: 'hotel-booking-app-2c070',
  storageBucket: 'hotel-booking-app-2c070.appspot.com',
  messagingSenderId: '308536271440',
  appId: '1:308536271440:web:cf389c892a5fa653486755'
}

export const storage = getStorage(initializeApp(firebaseConfig))
