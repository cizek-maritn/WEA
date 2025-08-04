import React, { useContext, useEffect, useState } from "react";
import { Col, FlexboxGrid, Modal, Pagination, Row } from "rsuite";
import BookCard from "../BasicComponents/Card";
import SortingPanel from "../BasicComponents/SortingPanel";
import { useTranslation } from "react-i18next";
//import { Detail } from "@rsuite/icons";
import BookDetail from "./BookDetail";
import axios from "axios";
import { basicUrl } from "../../Provider/Backend_URLs";
import { AppContext } from "../../Provider/AppProvider";
import Loader from "../BasicComponents/Loader";

const BookList = () => {
  const { store } = useContext(AppContext);
  const bookLimitOnPage = 18;
  const { t } = useTranslation();
  const [books, setBooks] = useState([]);
  const [filterArgs, setFilterArgs] = useState({
    minBookPages: 0,
    minRating: 0,
    title: "",
    authors: [],
    categories: [],
    minPublishedYear: 0,
    favorite: "False",
    isbn10: "",
    isbn13: "",
  });
  const [activePage, setActivePage] = useState(1);
  const [startBookPosition, setStartBookPosition] = useState(0);
  const [endBookPosition, setEndBookPosition] = useState(bookLimitOnPage);
  const [update, setUpdate] = useState(false);
  const [loading, setLoading] = useState(true);

  const [detailedBook, setDetailedBook] = useState(null);

  const changeBookPage = (page) => {
    setActivePage(page);
    setStartBookPosition((page - 1) * bookLimitOnPage);
    setEndBookPosition(page * bookLimitOnPage);
  };

  const getBooks = () => {
    setLoading(true);
    axios
      .get(
        `${basicUrl}/filterData?title=${filterArgs.title}&minRating=${filterArgs.minRating}&minPages=${filterArgs.minBookPages}&minYear=${filterArgs.minPublishedYear}&categories=${filterArgs.categories}&authors=${filterArgs.authors}&isbn10=${filterArgs.isbn10}&isbn13=${filterArgs.isbn10}&favorites=${filterArgs.favorite}`,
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
        setBooks(response.data);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    getBooks();
  }, [filterArgs, update]);
  if (loading) {
    return <Loader />;
  }
  return (
    <>
      <div>
        <h2>{t("bookList")}</h2>
        <Row>
          <Col
            xs={24}
            sm={24}
            md={18}
            lg={19}
            xl={20}
            style={{ textAlign: "center" }}
          >
            <Row>
              <FlexboxGrid fluid>
                {books
                  .slice(startBookPosition, endBookPosition)
                  .map((book, index) => (
                    <FlexboxGrid.Item
                      as={Col}
                      xs={24}
                      sm={12}
                      md={8}
                      lg={8}
                      xl={6}
                      xxl={4}
                      style={{ height: "370px", marginBottom: "10px" }}
                      key={index}
                    >
                      <BookCard book={book} onClick={setDetailedBook} />
                    </FlexboxGrid.Item>
                  ))}
              </FlexboxGrid>
            </Row>
            <Row>
              <Col
                style={{ alignSelf: "center" }}
                xs={24}
                sm={24}
                md={24}
                lg={24}
                xl={24}
              >
                <br />
                <Pagination
                  prev
                  last
                  next
                  first
                  size="md"
                  limit={bookLimitOnPage}
                  total={books.length}
                  activePage={activePage}
                  onSelect={changeBookPage}
                  layout={[
                    `${t("booksLength")}: ${books.length}`,
                    "-",
                    "pager",
                    "-",
                  ]}
                  maxButtons={4}
                />
              </Col>
            </Row>
          </Col>
          <Col xs={24} sm={24} md={6} lg={5} xl={4}>
            <SortingPanel
              sortBooks={books}
              setSortBooks={setBooks}
              filterArgs={filterArgs}
              setFilterArgs={setFilterArgs}
            />
          </Col>
        </Row>
      </div>

      <Modal
        open={detailedBook !== null}
        onClose={() => setDetailedBook(null)}
        //overflow
        style={{
          overflowX: "hidden",
          overflowY: "hidden",
        }}
      >
        <BookDetail
          isbn={detailedBook}
          update={update}
          setUpdate={setUpdate}
          loading={loading}
          setLoading={setLoading}
          books={books}
          setBooks={setBooks}
        />
      </Modal>
    </>
  );
};

export default BookList;
