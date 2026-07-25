import '../style/App.css';
import {createBrowserRouter, RouterProvider } from 'react-router-dom'

/**import components */
import Main from './main';
import Quiz from './quiz';
import Result from './result';
import { CheckUserExist } from '../helper/helper';

/** react routes */
const router = createBrowserRouter([
  {
    path : '/',
    element : <Main></Main>
  },
  {
    path : '/quiz',
    element : <CheckUserExist><Quiz /> </CheckUserExist>
  },
  {
    path : '/result',
    element : <CheckUserExist><Result /></CheckUserExist>
  }
])

function App() {
  return (
   <>
    <RouterProvider router={router}/>
    </>
  );
}

export default App;
