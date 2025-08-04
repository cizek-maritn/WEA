import { Icon } from "@rsuite/icons";
import { useTranslation } from "react-i18next";
import { FlexboxGrid, IconButton, List } from "rsuite";
import { BsCartDash } from "react-icons/bs";
import { useContext } from "react";
import { AppContext, REMOVE_FROM_BASKET } from "../../Provider/AppProvider";

const CartBook = ({ book, setUpdate, update }) => {
  const { dispatch } = useContext(AppContext);
  const { t } = useTranslation();
  const styleCenter = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "60px",
  };
  return (
    <List.Item key={book.isbn13}>
      <FlexboxGrid>
        <FlexboxGrid.Item colspan={6} style={styleCenter}>
          <img
            src={book.thumbnail}
            alt={book.title}
            style={{ maxHeight: "50px" }}
          />
        </FlexboxGrid.Item>
        <FlexboxGrid.Item colspan={6}>
          <p>{book.title}</p>
        </FlexboxGrid.Item>
        <FlexboxGrid.Item colspan={6}>
          <p>{book.price + t("currency")}</p>
        </FlexboxGrid.Item>
        <FlexboxGrid.Item colspan={6}>
          <IconButton
            icon={<Icon as={BsCartDash} />}
            circle
            appearance="subtle"
            color="orange"
            onClick={() => {
              //console.log("remove from basket", book.isbn13);
              dispatch({
                type: REMOVE_FROM_BASKET,
                payload: { isbn13: book.isbn13 },
              });
              setUpdate(!update);
            }}
          />
        </FlexboxGrid.Item>
      </FlexboxGrid>
    </List.Item>
  );
};

export default CartBook;
