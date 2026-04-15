/**
 * First we will load all of this project's JavaScript dependencies which
 * includes React and other helpers. It's a great starting point while
 * building robust, powerful web applications using React + Laravel.
 */

import './bootstrap';
import React from 'react';
import ReactDOM from 'react-dom';
import App from './components/App';

/**
 * Next, we will create a fresh React component instance and attach it to
 * the page. The App component handles all routing and state management.
 */

ReactDOM.render(<App />, document.getElementById('app'));
