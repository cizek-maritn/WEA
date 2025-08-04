import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { HStack, IconButton, Message, Panel, Text, useToaster } from "rsuite";
import {
  ADD_TO_BASKET,
  AppContext,
  REMOVE_FROM_BASKET,
} from "../../Provider/AppProvider";
import { Icon } from "@rsuite/icons";
import { BsCartPlus, BsCartDash } from "react-icons/bs";

const BookCard = ({ book, onClick, setUpdate, update }) => {
  const { t } = useTranslation();
  const { store, dispatch } = useContext(AppContext);
  const toaster = useToaster();
  const removeFromCartMessage = (
    <Message showIcon type="warning" bordered header={t("removedFromCart")}>
      {t("removedFromCartMessage") + book.title}
    </Message>
  );
  const addToCartMessage = (
    <Message showIcon type="success" bordered header={t("addedToCart")}>
      {t("addedToCartMessage") + book.title}
    </Message>
  );

  return (
    <Panel shaded bordered bodyFill style={{ height: "100%" }}>
      <div
        style={{ textAlign: "center", height: "200px" }}
        onClick={() => onClick(book.isbn13)}
      >
        <img
          src={book.thumbnail}
          alt={book.title}
          style={{
            maxWidth: "200px",
            maxHeight: "200px",
            minWidth: "200px",
            minHeight: "200px",
            alignItems: "center",
            marginTop: "10px",
          }}
        />
      </div>
      <Panel
        onClick={() => onClick(book.isbn13)}
        header={
          <Text size={16}>
            <div
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxHeight: "60px",
                lineHeight: "20px",
                cursor: "pointer",
              }}
              title={book.title}
            >
              {book.title}
            </div>
          </Text>
        }
      >
        <div>
          {book.price === 0 ? (
            <Text style={{ color: "red", marginTop: "20px" }} size={22}>
              {t("outOfStock")}
            </Text>
          ) : (
            <Text>
              {t("price")}: {book.price} {t("currency")}
            </Text>
          )}
        </div>
      </Panel>
      {store.jwt ? (
        <div>
          {book.price === 0 ? null : (
            <HStack justifyContent="space-around">
              {store.basket?.some((item) => item.isbn13 === book.isbn13) ? (
                <IconButton
                  color="orange"
                  appearance="ghost"
                  circle
                  icon={<Icon as={BsCartDash} />}
                  onClick={() => {
                    dispatch({
                      type: REMOVE_FROM_BASKET,
                      payload: { isbn13: book.isbn13 },
                    });
                    onClick(null);
                    toaster.push(removeFromCartMessage, {
                      placement: "topCenter",
                      duration: 3000,
                    });
                    //console.log(store.basket);
                  }}
                />
              ) : (
                <IconButton
                  color="green"
                  appearance="primary"
                  circle
                  icon={<Icon as={BsCartPlus} />}
                  onClick={() => {
                    const bookToBasket = {
                      isbn13: book.isbn13,
                      thumbnail: book.thumbnail,
                      title: book.title,
                      price: book.price,
                    };
                    dispatch({
                      type: ADD_TO_BASKET,
                      payload: { book: book },
                    });
                    toaster.push(addToCartMessage, {
                      placement: "topCenter",
                      duration: 3000,
                    });
                    //console.log(store.basket);
                  }}
                />
              )}
            </HStack>
          )}
        </div>
      ) : null}
    </Panel>
  );
};

export default BookCard;
