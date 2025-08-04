import { Nav, Sidenav, useToaster } from "rsuite";
import { Icon } from "@rsuite/icons";
import { Link, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppContext, USER_SIGNOUT } from "../../Provider/AppProvider";
import { AiOutlineUser } from "react-icons/ai";
import { CiViewList } from "react-icons/ci";
import { BsCart } from "react-icons/bs";
import Messages from "../BasicComponents/Messages";

const SideNavigation = ({ openKeys, onOpenChange, ...navProps }) => {
  const { t } = useTranslation();
  const { store, dispatch } = useContext(AppContext);
  const navigate = useNavigate();
  const messages = Messages();
  const toaster = useToaster();
  const logout = () => {
    dispatch({ type: USER_SIGNOUT });
    toaster.push(messages.userLoggedOut, {
      placement: "topCenter",
      duration: 3000,
    });
    navigate("/");
  };
  useState(() => {
    //console.log(store, store.user);
  }, [store]);
  return (
    <>
      <Sidenav
        appearance="inverse"
        expanded={true}
        openKeys={openKeys}
        onOpenChange={onOpenChange}
        style={{ height: "100vh" }}
      >
        <Sidenav.Body>
          <Nav {...navProps}>
            <Nav.Item
              eventKey="1"
              active
              icon={<Icon as={CiViewList} />}
              as={Link}
              to={"/"}
            >
              {t("bookList")}
            </Nav.Item>
            <Nav.Item as={Link} to={"/cart"} icon={<Icon as={BsCart} />}>
              {t("basket")}
            </Nav.Item>
            <Nav.Menu
              eventKey="3"
              icon={<Icon as={AiOutlineUser} />}
              title={store.user ? store.user.username : t("user")}
            >
              {store.user ? (
                <>
                  <Nav.Item as={Link} to={"/user-detail"}>
                    {t("userDetail")}
                  </Nav.Item>
                  <Nav.Item as={Link} to={"/user-orders"}>
                    {t("userOrders")}
                  </Nav.Item>
                  <Nav.Item onClick={logout}>{t("logout")}</Nav.Item>
                </>
              ) : (
                <>
                  <Nav.Item as={Link} to={"/user-entry?type=login"}>
                    {t("login")}
                  </Nav.Item>
                </>
              )}
            </Nav.Menu>
          </Nav>
        </Sidenav.Body>
      </Sidenav>
    </>
  );
};

export default SideNavigation;
