import { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Text,
  HStack,
  Panel,
  PanelGroup,
} from "rsuite";
import { AppContext } from "../../Provider/AppProvider";
import axios from "axios";
import { basicUrl } from "../../Provider/Backend_URLs";
import Loader from "../BasicComponents/Loader";
import StackItem from "rsuite/esm/Stack/StackItem";

const UserOrders = () => {
  const { t } = useTranslation();
  const { store } = useContext(AppContext);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const header = (order) => {
    const dateTime = order.orderDate.split(" ");
    const date = dateTime[0].split("-");
    var state = "";
    var color = "";
    switch (order.orderState) {
      case "VYŘIZOVANÁ":
        color = "cyan";
        state = t("processed");
        break;
      case "DORUČOVANÁ":
        color = "yellow";
        state = t("delivered");
        break;
      case "ZRUŠENÁ":
        color = "red";
        state = t("canceled");
        break;
      case "DOKONČENÁ":
        color = "green";
        state = t("completed");
        break;
      default:
        color = "violet";
        state = t("unknown");
    }
    return (
      <HStack justifyContent="space-around">
        <p>{t("orderFromDay")}</p>
        <p>{date.join(". ") + " " + dateTime[1].split(".")[0]}</p>

        <p>{t("priceOfOrder")}</p>
        <p>{order.totalPrice + " " + t("currency")}</p>
        <Text size={"sm"} color={color} transform="uppercase">
          {state}
        </Text>
      </HStack>
    );
  };

  const getOrders = async () => {
    setLoading(true);
    axios
      .get(basicUrl + "/getOrders", {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          Authorization: `Bearer ${store.jwt}`,
        },
      })
      .then((response) => {
        setOrders(response.data);
      })
      .catch((error) => {
        //console.log(error);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  useEffect(() => {
    getOrders();
  }, []);
  if (loading) {
    return <Loader />;
  }
  return (
    <>
      {orders.length > 0 ? (
        <PanelGroup accordion bordered>
          {orders.map((order, index) => (
            <Panel style={{ width: "100%" }} header={header(order)} key={index}>
              {order.isbns.map((isbn, index) => (
                <HStack key={index}>
                  <StackItem grow={1}>
                    <img src={isbn.thumbnail} alt={isbn.title} />
                  </StackItem>
                  <StackItem grow={1}>
                    <p>{isbn.title}</p>
                  </StackItem>
                  <StackItem grow={1}>
                    <p>{isbn.price + " " + t("currency")}</p>
                  </StackItem>
                </HStack>
              ))}
            </Panel>
          ))}
        </PanelGroup>
      ) : (
        <h1>{t("noOrders")}</h1>
      )}
    </>
  );
};

/* const PanelHeader = ({ order }) => {
  const { t } = useTranslation();

  return (
    <>
      Nabídka ze dne: {date()} - cena objednávky:{" "}
      {order.totalPrice + " " + t("currency")}
    </>
  );
}; */

export default UserOrders;
