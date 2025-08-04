import { Col } from "rsuite";
import { GuardSpinner } from "react-spinners-kit";
import { useContext } from "react";
import { AppContext } from "../../Provider/AppProvider";

const Loader = () => {
  const { store } = useContext(AppContext);
  return (
    <Col
      xs={1}
      xsPush={12}
      style={{ textAlign: "center", verticalAlign: "center", width: "100vw" }}
    >
      <br />
      <GuardSpinner
        size={50}
        frontColor={store.theme === "high-contrast" ? "#F1FF06" : "#169DE0"}
        loading={true}
      />
    </Col>
  );
};

export default Loader;
