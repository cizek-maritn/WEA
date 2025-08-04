import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Divider,
  HStack,
  IconButton,
  Message,
  Modal,
  useToaster,
} from "rsuite";
import Comments from "./Comments";
import { basicUrl } from "../../Provider/Backend_URLs";
import {
  ADD_TO_BASKET,
  AppContext,
  REMOVE_FROM_BASKET,
  USER_GET_DATA,
} from "../../Provider/AppProvider";
import { TiHeartOutline } from "react-icons/ti";
import { GoHeartFill } from "react-icons/go";
import { Icon } from "@rsuite/icons";
import { BsCartDash, BsCartPlus } from "react-icons/bs";
import { RatingInput } from "../BasicComponents/NumberInput";
import Loader from "../BasicComponents/Loader";
import Messages from "../BasicComponents/Messages";

const BookDetail = ({ isbn, update, setUpdate }) => {
  const { store, dispatch } = useContext(AppContext);
  const { t } = useTranslation();
  const [book, setBook] = useState(null);
  const [rating, setRating] = useState(
    store.user?.ratings?.find((item) => item.isbn13 === isbn)?.rating || 0
  );
  const [loading, setLoading] = useState(true);
  const toaster = useToaster();
  const messages = Messages();
  //const [update, setUpdate] = useState(false);
  const getData = () => {
    setLoading(true);
    axios
      .post(
        `${basicUrl}/getData?isbn13=${isbn}`,
        {
          isbn13: isbn,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      )
      .then((response) => {
        //console.log(response.data);
        setBook(response.data);
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      })
      .finally(() => {
        setLoading(false);
      });
  };
  const removeFromCartMessage = (
    <Message showIcon type="warning" bordered header={t("removedFromCart")}>
      {t("removedFromCartMessageWithoutBookTitle")}
    </Message>
  );
  const addToCartMessage = (
    <Message showIcon type="success" bordered header={t("addedToCart")}>
      {t("addedToCartMessageWithoutBookTitle")}
    </Message>
  );

  const profileUpdate = () => {
    setLoading(true);
    axios
      .get(basicUrl + "/profile", {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          Authorization: `Bearer ${store.jwt}`,
        },
      })
      .then((response) => {
        setUpdate(!update);
        dispatch({
          type: USER_GET_DATA,
          payload: { user: response.data },
        });
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const addFavorite = () => {
    setLoading(true);
    axios
      .post(
        `${basicUrl}/addFav`,
        {
          isbn13: book.isbn13,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            Authorization: `Bearer ${store.jwt}`,
          },
        }
      )
      .then((response) => {
        //console.log(response.data);
        setUpdate(!update);
        toaster.push(messages.addedToFavorites, {
          placement: "topCenter",
          duration: 3000,
        });
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      })
      .finally(() => {
        profileUpdate();
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const removeFavorite = () => {
    setLoading(true);
    axios
      .post(
        `${basicUrl}/removeFav`,
        {
          isbn13: book.isbn13,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            Authorization: `Bearer ${store.jwt}`,
          },
        }
      )
      .then((response) => {
        //console.log(response.data);
        toaster.push(messages.removedFromFavorites, {
          placement: "topCenter",
          duration: 3000,
        });
        setUpdate(!update);
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      })
      .finally(() => {
        profileUpdate();
        setLoading(false);
      });
  };

  const addRating = () => {
    setLoading(true);
    axios
      .post(
        `${basicUrl}/addRating`,
        {
          isbn13: book.isbn13,
          rating: rating,
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
            Authorization: `Bearer ${store.jwt}`,
          },
        }
      )
      .then((response) => {
        //console.log(response.data);
        setUpdate(!update);
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      })
      .finally(() => {
        profileUpdate();
        setLoading(false);
      });
  };

  useEffect(() => {
    getData();
  }, [update]);
  if (loading) {
    return <Loader />;
  }
  return (
    <>
      <Modal.Header>
        <Modal.Title style={{ textAlign: "center" }}>
          <h1>{book.title}</h1>
          <p style={{ fontSize: "1.5em" }}>{book.subtitle}</p>
        </Modal.Title>
      </Modal.Header>
      <Modal.Body style={{ textAlign: "center" }}>
        <img src={book.thumbnail} alt={book.title} style={{ width: "300px" }} />
        {store.user ? (
          <>
            <Divider />
            <HStack justifyContent="space-around">
              {store.user.favorites?.some(
                (item) => item.isbn13 === book.isbn13
              ) ? (
                <IconButton
                  circle
                  color="red"
                  appearance="ghost"
                  icon={<Icon as={TiHeartOutline} />}
                  onClick={() => {
                    removeFavorite();
                  }}
                />
              ) : (
                <IconButton
                  color="red"
                  appearance="primary"
                  circle
                  icon={<Icon as={GoHeartFill} />}
                  onClick={() => {
                    addFavorite();
                  }}
                />
              )}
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
                      payload: { book: bookToBasket },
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
            <RatingInput
              readOnly={
                store.user.ratings?.some((item) => item.isbn13 === book.isbn13)
                  ? true
                  : false
              }
              value={rating}
              setValue={setRating}
              text={t("myRating")}
              onClick={addRating}
            />
          </>
        ) : null}
        <Divider />
        <p style={{ fontSize: "1.2em", textAlign: "left" }}>
          {t("authors")}:&emsp;
          {book.authors.map((item) => item.author).join(", ")}
          <br />
          {t("categories")}:&emsp;
          {book.categories.map((item) => item.category).join(", ")}
          <br />
          {t("pages")}:&emsp;
          {book.num_pages}
          <br />
          {t("averageRating")}:&emsp;
          {book.total_average_rating
            ? book.total_average_rating
            : book.average_rating}
          <br />
          {t("ratingCounts")}:&emsp;
          {book.total_ratings_count
            ? book.total_ratings_count
            : book.ratings_count}
          <br />
          {t("publicationYear")}:&emsp;
          {book.published_year}
          <br />
          ISBN 13:&emsp;
          {book.isbn13}
          <br />
          ISBN 10:&emsp;
          {book.isbn10}
          <Divider>{t("description")}</Divider>
          {book.description}
        </p>
        <Divider>{t("comments")}</Divider>
        <Comments
          comments={book.comments}
          isbn={book.isbn13}
          update={update}
          setUpdate={setUpdate}
        />
      </Modal.Body>
    </>
  );
};

export default BookDetail;
