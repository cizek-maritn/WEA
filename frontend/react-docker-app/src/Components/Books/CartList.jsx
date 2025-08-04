import { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Col, Divider, List, Message, Row } from "rsuite";
import { AppContext } from "../../Provider/AppProvider";
import CartBook from "./CartBook";
import { useNavigate } from "react-router-dom";

const Cart = () => {
  const { t } = useTranslation();
  const { store } = useContext(AppContext);
  const [update, setUpdate] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {}, [update]);
  return (
    <>
      <h1>{t("cartContent")}</h1>
      <Row>
        <Col md={18}>
          {store.basket.length === 0 && (
            <Message type="warning" header={t("cartEmpty")}>
              <p>{t("cartEmptyInfo")}</p>
            </Message>
          )}
          <List hover>
            {store.basket.map((item) => (
              <CartBook
                key={item.isbn13}
                book={item}
                update={update}
                setUpdate={setUpdate}
              />
            ))}
          </List>
        </Col>
        <Col md={6}>
          <Message type="info" header={t("cartInfo")}>
            <p>
              {t("numberItemsCart")}: {store.basket.length}
            </p>
            <p>
              {t("totalPrice")}:{" "}
              {store.basket.reduce((acc, item) => acc + item.price, 0)}
              {t("currency")}
            </p>
            <Divider />
            <Button
              color="violet"
              block
              appearance="default"
              onClick={() => navigate("/order")}
            >
              {t("checkout")}
            </Button>
          </Message>
        </Col>
      </Row>
    </>
  );
};

export default Cart;
