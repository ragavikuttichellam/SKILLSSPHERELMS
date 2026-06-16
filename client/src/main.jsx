import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store } from './store/store';
import { router } from './routes/router';

import { finishAuthInitialization, loadSession } from './store/slices/authSlice';

import './index.css';

if (localStorage.getItem('skillsphere_access_token')) {
  store.dispatch(loadSession());
} else {
  store.dispatch(finishAuthInitialization());
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
</React.StrictMode>
);

 

