import "./App.css";
import "rsuite/dist/rsuite.min.css";
import { AppProvider } from "./Provider/AppProvider";
import { Col, Row } from "rsuite";
import Navigation from "./Components/Layout/Navigation";
import SideNavigation from "./Components/Layout/SideNavigation";
import { useEffect, useState } from "react";
import BookRouter from "./Components/Functionality/BookRouter";
import { BrowserRouter } from "react-router-dom";
import "./i18n";

function App() {
  const [activeKey, setActiveKey] = useState("1");
  const [openKeys, setOpenKeys] = useState(["3", "4"]);

  useEffect(() => {}, []);
  return (
    <AppProvider>
      <BrowserRouter basename="/">
        <Navigation />
        <Row>
          <Col xs={24} sm={24} md={2} lg={2} xl={2}>
            <SideNavigation
              activeKey={activeKey}
              openKeys={openKeys}
              onSelect={setActiveKey}
              onOpenChange={setOpenKeys}
            />
          </Col>
          <Col xs={24} sm={24} md={22} lg={22} xl={21}>
            <BookRouter />
          </Col>
        </Row>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
