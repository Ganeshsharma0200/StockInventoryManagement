import '../style/App.css'
import SignupForm from './sinup';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';


const router = createBrowserRouter([{
  path: '/home',
  element: <div>home</div>
},
{
  path: '/sinup',
  element: <SignupForm/>
}, {
  path: '/login',
  element: <div>login</div>
}, {
  path: '/dashboard',
  element: <div>dashborad</div>
}, {
  path: '/contactus',
  element: <div>home</div>
}
])

function app() {
  return (
    <>
    <RouterProvider router={router} />
    </>
  );
}

export default app;
