import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Nav, Navbar, Toggle } from "rsuite";
import NavbarBrand from "rsuite/esm/Navbar/NavbarBrand";
import {
  AppContext,
  DARK_THEME,
  HIGH_CONTRAST_THEME,
  LIGHT_THEME,
} from "../../Provider/AppProvider";
import { MdContrast, MdDarkMode, MdLightMode } from "react-icons/md";
import { useTranslation } from "react-i18next";

const Navigation = (props) => {
  const { dispatch, store } = useContext(AppContext);
  const { t, i18n } = useTranslation();
  const [language, setLanguage] = useState({ value: true, state: "cs" });
  useEffect(() => {}, [store]);
  useEffect(() => {
    i18n.changeLanguage(language.state);
  }, [language, i18n]);
  return (
    <Navbar appearance="inverse">
      <NavbarBrand
        as={Link}
        to={"/"}
        style={{ fontSize: "2.4rem", padding: "0", marginLeft: "10px" }}
      >
        BookStock s.r.o.
      </NavbarBrand>
      <Nav pullRight>
        <Nav.Item as={Col} style={{ textAlign: "center" }}>
          <Toggle
            color="orange"
            checkedChildren={"en"}
            unCheckedChildren="cs"
            value={language.value}
            onChange={() => {
              setLanguage({
                value: !language.value,
                state: language.state === "cs" ? "en" : "cs",
              });
            }}
            size={"lg"}
            style={{ width: "120px" }}
          />
        </Nav.Item>
        <Nav.Menu
          title={t("theme")}
          icon={<ActualThemeIcon theme={store.theme} />}
          openDirection="end"
        >
          <Nav.Item
            icon={<MdLightMode />}
            onClick={(e) => dispatch({ type: LIGHT_THEME })}
            disabled={store.theme === "light"}
          >
            {t("light")}
          </Nav.Item>
          <Nav.Item
            icon={<MdDarkMode />}
            onClick={(e) => dispatch({ type: DARK_THEME })}
            disabled={store.theme === "dark"}
          >
            {t("dark")}
          </Nav.Item>
          <Nav.Item
            icon={<MdContrast />}
            onClick={(e) => dispatch({ type: HIGH_CONTRAST_THEME })}
            disabled={store.theme === "high-contrast"}
          >
            {t("contrast")}
          </Nav.Item>
        </Nav.Menu>
      </Nav>
    </Navbar>
  );
};

const ActualThemeIcon = ({ theme, ...props }) => {
  switch (theme) {
    case "light":
      return <MdLightMode />;
    case "dark":
      return <MdDarkMode />;
    case "high-contrast":
      return <MdContrast />;
    default:
      return <MdLightMode />;
  }
};

export default Navigation;
