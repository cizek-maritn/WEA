import { useContext, useEffect, useState } from "react";
import {
  Button,
  CheckPicker,
  Col,
  Divider,
  Input,
  SelectPicker,
  Sidenav,
  Stack,
  Toggle,
} from "rsuite";
import { NumberInput } from "../BasicComponents/NumberInput";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { basicUrl } from "../../Provider/Backend_URLs";
import { AppContext } from "../../Provider/AppProvider";

const SortingPanel = ({
  sortBooks,
  setSortBooks,
  filterArgs,
  setFilterArgs,
}) => {
  const { store } = useContext(AppContext);
  const { t } = useTranslation();
  const [sortType, setSortType] = useState("titleAsc");
  const [minBookPages, setMinBookPages] = useState(
    filterArgs.minBookPages ? Number(filterArgs.minBookPages) : Number(0)
  );
  const [minRating, setMinRating] = useState(
    filterArgs.minRating ? Number(filterArgs.minRating) : Number(0)
  );
  const [minPublishedYear, setMinPublishedYear] = useState(
    filterArgs.minPublishedYear
      ? Number(filterArgs.minPublishedYear)
      : Number(0)
  );
  const [selectedAuthors, setAuthors] = useState(
    filterArgs.authors.length > 0 ? filterArgs.authors.split(",") : []
  );
  const [categories, setCategories] = useState(
    filterArgs.authors.length > 0 ? filterArgs.authors.split(",") : []
  );
  const [isbn10, setIsbn10] = useState(
    filterArgs.isbn10 ? filterArgs.isbn10 : ""
  );
  const [isbn13, setIsbn13] = useState(
    filterArgs.isbn13 ? filterArgs.isbn13 : ""
  );
  const [title, setTitle] = useState(filterArgs.title ? filterArgs.title : "");
  const [filteredAuthors, setFilteredAuthors] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);

  const [authorsArray, setAuthorsArray] = useState(
    filterArgs.authors.length > 0 ? filterArgs.authors : []
  );
  const [categoriesArray, setCategoriesArray] = useState(
    filterArgs.categories.length > 0 ? filterArgs.categories : []
  );
  const [favorite, setFavorite] = useState(filterArgs.favorite === "True");

  const data = [
    { label: t("titleAsc"), value: "titleAsc" },
    { label: t("titleDesc"), value: "titleDesc" },
    { label: t("priceAsc"), value: "priceAsc" },
    { label: t("priceDesc"), value: "priceDesc" },
  ];

  const handleSort = (e) => {
    let data = [...sortBooks];
    //console.log(data);
    switch (sortType) {
      case "titleAsc":
        data.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "titleDesc":
        data.sort((a, b) => b.title.localeCompare(a.title));
        break;
      case "priceDesc":
        data.sort((a, b) => a.price - b.price);
        break;
      case "priceAsc":
        data.sort((a, b) => b.price - a.price);
        break;
      default:
        data.sort((a, b) => a.title.localeCompare(b.title));
        setSortType("titleAsc");
        break;
    }
    setSortBooks(data);
  };
  const reset = () => {
    setMinBookPages(null);
    setMinRating(null);
    setMinPublishedYear(null);
    setAuthors([]);
    setCategories([]);
    setIsbn10("");
    setIsbn13("");
    setTitle("");
    setFilterArgs({
      ...filterArgs,
      minBookPages: 0,
      minRating: 0,
      title: "",
      authors: "",
      categories: "",
      minPublishedYear: 0,
      isbn10: "",
      isbn13: "",
    });
    //console.log(filterArgs);
  };

  const filter = () => {
    setFilterArgs({
      ...filterArgs,
      minBookPages: minBookPages,
      minRating: minRating,
      title: title,
      authors: selectedAuthors.length > 1 ? selectedAuthors.join(",") : "",
      categories: categories.length > 1 ? categories.join(",") : "",
      minPublishedYear: minPublishedYear,
      isbn10: isbn10,
      isbn13: isbn13,
    });
    //console.log(filterArgs);
  };

  const getCategories = () => {
    let categoriesArrayHelp = [];
    axios
      .get(basicUrl + "/getCategories", {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      })
      .then((response) => {
        //console.log(response.data);
        response.data.forEach((category) => {
          categoriesArrayHelp.push(category);
        });
        categoriesArrayHelp = categoriesArrayHelp.map((category) => ({
          label: category,
          value: category,
        }));
        //console.log(categoriesArrayHelp);
        setCategoriesArray(categoriesArrayHelp);
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      });
  };

  const getAuthors = () => {
    let authorsArrayHelp = [];
    axios
      .get(basicUrl + "/getAuthors", {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      })
      .then((response) => {
        //console.log(response);
        response.data.forEach((author) => {
          authorsArrayHelp.push(author);
        });
        //console.log(authorsArrayHelp);
        authorsArrayHelp = authorsArrayHelp.map((author) => ({
          label: author,
          value: author,
        }));
        //console.log(authorsArrayHelp);
        setAuthorsArray(authorsArrayHelp);
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      });
    //console.log(authorsArray);
  };

  const filterAuthors = (searchText) => {
    if (searchText.length >= 3) {
      setFilteredAuthors(
        authorsArray.filter((author) => author.label.includes(searchText))
      );
    } else {
      setFilteredAuthors(authorsArray.slice(0, 50));
    }
  };
  const filterCategories = (searchText) => {
    if (searchText.length >= 3) {
      setFilteredCategories(
        categoriesArray.filter((category) =>
          category.label.includes(searchText)
        )
      );
    } else {
      setFilteredCategories(categoriesArray.slice(0, 50));
    }
  };

  useEffect(() => {
    getCategories();
    getAuthors();
  }, []);

  return (
    <Sidenav appearance="inverse" style={{ padding: "20px" }}>
      <Sidenav.Body>
        <h4>{t("sortBy")}</h4>
        <br />

        <SelectPicker
          block
          data={data}
          searchable={false}
          value={sortType}
          onChange={(e) => {
            if (e === null) {
              setSortType("titleAsc");
            } else {
              setSortType(e);
            }
            handleSort();
          }}
        />
        <Divider />
        <h4>{t("filtres")}</h4>
        {store.jwt ? (
          <Col xs={24} style={{ textAlign: "center" }}>
            <Stack justifyContent="center">
              <Toggle
                color="red"
                checkedChildren={t("favBooksOnly")}
                unCheckedChildren={t("allBooks")}
                checked={favorite}
                onChange={(e) => {
                  setFavorite(!favorite);
                  setFilterArgs({
                    ...filterArgs,
                    favorite: !favorite ? "True" : "False",
                  });
                }}
                size={"lg"}
                style={{ width: "300px" }}
              />
            </Stack>
          </Col>
        ) : null}
        <label>{t("title")}</label>
        <Input placeholder={t("title")} value={title} onChange={setTitle} />
        <label>ISBN-10</label>
        <Input placeholder={"ISBN-10"} value={isbn10} onChange={setIsbn10} />
        <label>ISBN-13</label>
        <Input placeholder={"ISBN-13"} value={isbn13} onChange={setIsbn13} />
        <NumberInput
          number={minRating}
          setNumber={setMinRating}
          min={0}
          max={5}
          step={0.1}
          text={t("minimalRating")}
        />

        <NumberInput
          number={minBookPages}
          setNumber={setMinBookPages}
          min={0}
          step={1}
          text={t("minimalNumberOfPages")}
        />

        <NumberInput
          number={minPublishedYear}
          setNumber={setMinPublishedYear}
          min={0}
          step={1}
          max={new Date().getFullYear()}
          text={t("minimalPublicationYear")}
        />
        <label>{t("categories")}</label>
        <CheckPicker
          data={filteredCategories}
          searchable
          block
          defaultValue={
            filterArgs.categories.length > 0
              ? filterArgs.categories.split(",")
              : []
          }
          onSearch={filterCategories}
          onChange={(e) => {
            setCategories(e);
          }}
          virtualized
        />
        <label>{t("authors")}</label>
        {/*console.log(selectedAuthors)*/}
        <CheckPicker
          data={filteredAuthors}
          searchable
          block
          defaultValue={selectedAuthors}
          value={selectedAuthors}
          onSearch={filterAuthors}
          onChange={(e) => {
            setAuthors(e);
          }}
          menuStyle={{ maxHeight: "300px" }}
          virtualized
        />
        <br />
        <Button block style={{ textAlign: "center" }} onClick={filter}>
          {t("applyFilters")}
        </Button>
        <Button block style={{ textAlign: "center" }} onClick={reset}>
          {t("resetFilters")}
        </Button>
      </Sidenav.Body>
    </Sidenav>
  );
};

export default SortingPanel;
