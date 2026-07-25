import React from 'react';
import ReactDOM from 'react-dom/client';
import './style/index.css';
import App from './component/App';

/**redux store */
import store from './redux/store';
import { Provider } from 'react-redux';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <Provider store={store}>
    <App />
  </Provider>
);

