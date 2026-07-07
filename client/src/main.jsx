import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { store } from './store/store';
import { createAppRouter } from './routes/router';

import { finishAuthInitialization, loadSession } from './store/slices/authSlice';

import './index.css';

// Always attempt session restoration from the refresh token cookie.
// Local storage access tokens are not used in this app.
store.dispatch(loadSession());

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={createAppRouter()} />
    </Provider>
  </React.StrictMode>
);
 

