import { Route, Routes } from "react-router-dom";
import BookList from "../Books/BookList";
import UserEntry from "../Users/UserEntry";
import UserDetail from "../Users/UserDetail";
import Cart from "../Books/CartList";
import Order from "../Books/Order";
import UserOrders from "../Users/UserOrders";

const BookRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<BookList />} />
      <Route path="/user-entry" element={<UserEntry />} />
      <Route path="/user-detail" element={<UserDetail />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/order" element={<Order />} />
      <Route path="/user-orders" element={<UserOrders />} />
    </Routes>
  );
};

export default BookRouter;
