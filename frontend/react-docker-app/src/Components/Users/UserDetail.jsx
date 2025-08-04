import { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppContext, USER_UPDATE_DATA } from "../../Provider/AppProvider";
import {
  Button,
  Checkbox,
  Col,
  DatePicker,
  InlineEdit,
  Radio,
  RadioGroup,
  Row,
  Tabs,
  IconButton,
  Input,
  TagGroup,
  Tag,
  HStack,
  useToaster,
} from "rsuite";
import axios from "axios";
import { basicUrl } from "../../Provider/Backend_URLs";
import { Icon } from "@rsuite/icons";
import { GoPlus } from "react-icons/go";
import Messages from "../BasicComponents/Messages";

const UserDetail = () => {
  const { t } = useTranslation();
  const toaster = useToaster();
  const messages = Messages();
  const { store, dispatch } = useContext(AppContext);
  const [userName, setUserName] = useState(store.user.username);
  const [email, setEmail] = useState(store.user.email);
  const [phone, setPhone] = useState(store.user.phone);
  const [gender, setGender] = useState(store.user.gender);
  const [birthDate, setBirthDate] = useState(store.user.birthDate);
  const [gdpr, setGdpr] = useState(store.user.gdpr);
  const [pStreet, setPStreet] = useState(store.user.pStreet);
  const [pCity, setPCity] = useState(store.user.pCity);
  const [pPSC, setPPSC] = useState(store.user.pPSC);
  const [fStreet, setFStreet] = useState(store.user.fStreet);
  const [fCity, setFCity] = useState(store.user.fCity);
  const [fPSC, setFPSC] = useState(store.user.fPSC);
  const [company, setCompany] = useState(store.user.company);
  const [ic, setIC] = useState(store.user.ic);
  const [dic, setDIC] = useState(store.user.dic);
  const [favGenres, setFavGenres] = useState(
    store.user.favGenres[0]?.genre?.length > 0
      ? store.user.favGenres[0].genre.split(",")
      : []
  );
  const [ref, setRef] = useState(store.user.ref);
  //console.log(store.user.favGenres[0].genre);
  const [unauthorized, setUnauthorized] = useState(false);
  const [invoiceAddress, setInvoiceAddress] = useState(false);
  const [corporate, setCorporate] = useState(false);
  const [favgenresTyping, setFavGenresTyping] = useState(false);
  const [favGenresInput, setFavGenresInput] = useState();
  //console.log(store.user, user);

  const addGenre = () => {
    if (favGenresInput === "") {
      setFavGenresInput("");
      return;
    }
    setFavGenres([...favGenres, favGenresInput]);
    setFavGenresTyping(false);
    setFavGenresInput("");
  };

  const removeGenre = (index) => {
    setFavGenres(favGenres.filter((genre, i) => i !== index));
  };

  const saveChanges = () => {
    //console.log(store.user);
    //console.log(ref);
    axios
      .post(
        basicUrl + "/changeData",
        {
          pStreet: pStreet,
          pCity: pCity,
          pPSC: pPSC,
          fStreet: fStreet,
          fCity: fCity,
          fPSC: fPSC,
          phone: phone,
          company: company,
          ic: ic,
          dic: dic,
          gender: gender,
          birthDate: birthDate,
          ref: ref,
          gdpr: gdpr,
          favGenres: favGenres.join(","),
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
        toaster.push(messages.profileEditedMessage, {
          placement: "topCenter",
          duration: 3000,
        });
      })
      .catch((error) => {
        //console.log(error);
        toaster.push(messages.editProfileUnseccesful, {
          placement: "topCenter",
          duration: 3000,
        });
      })
      .finally(() => {
        getUserData();
      });
  };
  const getUserData = () => {
    axios
      .get(basicUrl + "/profile", {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
          Authorization: `Bearer ${store.jwt}`,
        },
      })
      .then((response) => {
        //console.log(response.data);
        dispatch({
          type: USER_UPDATE_DATA,
          payload: { user: response.data },
        });
      })
      .catch((error) => {});
  };

  useEffect(() => {
    if (store.jwt !== "") {
      if (
        store.user.fStreet !== store.user.pStreet &&
        store.user.fCity !== store.user.pCity &&
        store.user.fPSC !== store.user.pPSC &&
        store.user.fStreet !== "" &&
        store.user.fCity !== "" &&
        store.user.fPSC !== ""
      ) {
        setInvoiceAddress(true);
      }
      if (
        store.user.company !== "" &&
        store.user.ic !== "" &&
        store.user.dic !== ""
      ) {
        setCorporate(true);
      }
      return;
    }
    setUnauthorized(true);
  }, [store]);

  useEffect(() => {}, [invoiceAddress, corporate]);

  if (unauthorized) {
    return <h1>{t("unauthorized")}</h1>;
  }
  return (
    <>
      <h1>{t("userDetail") + " " + store.user.username}</h1>
      <Tabs defaultActiveKey="1">
        <Tabs.Tab eventKey="1" title={t("profile")}>
          <Row>
            <Col xl={2} lg={2}>
              <label>{t("username")}</label>
            </Col>
            <Col xl={2} lg={2}>
              <InlineEdit
                placeholder={t("clickToEdit")}
                defaultValue={userName}
                onChange={(value) => {
                  setUserName(value);
                }}
              />
            </Col>
          </Row>
          <Row>
            <Col xl={2} lg={2}>
              <label>{t("email")}</label>
            </Col>
            <Col xl={2} lg={2}>
              <InlineEdit
                placeholder={t("clickToEdit")}
                defaultValue={email}
                onChange={(value) => {
                  setEmail(value);
                }}
              />
            </Col>
          </Row>
          <Row>
            <Col xl={2} lg={2}>
              <label>{t("phoneNum")}</label>
            </Col>
            <Col xl={2} lg={2}>
              <InlineEdit
                placeholder={t("clickToEdit")}
                defaultValue={phone}
                onChange={(value) => {
                  setPhone(value);
                }}
              />
            </Col>
          </Row>
          <Row>
            <Col xl={2} lg={2}>
              <label>{t("gender")}</label>
            </Col>
            <Col xl={2} lg={2}>
              <RadioGroup
                inline
                onChange={(value) => {
                  setGender(value);
                }}
                defaultValue={gender}
              >
                <Radio value="male">{t("male")}</Radio>
                <Radio value="female">{t("female")}</Radio>
                <Radio value="other">{t("other")}</Radio>
              </RadioGroup>
            </Col>
          </Row>
          <Row>
            <Col xl={2} lg={2}>
              <label>{t("birthDate")}</label>
            </Col>
            <Col sm={5}>
              <DatePicker
                placeholder={t("selectBirthDate")}
                format="dd. MM. yyyy"
                defaultValue={() => {
                  if (birthDate === "") {
                    return null;
                  }
                  var parts = birthDate.split(". ");
                  var formaterDateString = `${parts[2]}-${parts[1].padStart(
                    2,
                    "0"
                  )}-${parts[0].padStart(2, "0")}`;
                  var date = new Date(formaterDateString);
                  return date;
                }}
                onChange={(value) => {
                  setBirthDate(value.toLocaleDateString());
                }}
              />
            </Col>
          </Row>
          <Row>
            <HStack>
              <Col xl={2} lg={2}>
                <label>{t("favGenres")}</label>
              </Col>
              {favGenres.length > 0 ? (
                <Col sx={24}>
                  <TagGroup>
                    {favGenres.map((genre, index) => (
                      <Tag
                        key={index}
                        closable
                        onclose={() => removeGenre(index)}
                      >
                        {genre}
                      </Tag>
                    ))}
                  </TagGroup>
                </Col>
              ) : null}
              <Col sx={24}>
                {favgenresTyping ? (
                  <Input
                    size="xs"
                    value={favGenresInput}
                    onChange={setFavGenresInput}
                    onBlur={addGenre}
                    onPressEnter={addGenre}
                  />
                ) : (
                  <IconButton
                    icon={<Icon as={GoPlus} />}
                    onClick={() => {
                      setFavGenresTyping(true);
                    }}
                    appearance="ghost"
                    color="blue"
                  />
                )}
              </Col>
            </HStack>
          </Row>
          <Row>
            <Col xl={2} lg={2}>
              <label>{t("ref")}</label>
            </Col>
            <Col sm={22}>
              <Input
                placeholder={t("clickToEdit")}
                defaultValue={ref}
                onChange={(value) => {
                  setRef(value);
                }}
                as={"textarea"}
              />
            </Col>
          </Row>
          <Row>
            <Checkbox
              defaultChecked={gdpr === "True"}
              disabled
              onChange={(value) => {
                setGdpr(value ? "True" : "False");
              }}
            >
              {t("gdpr")}
            </Checkbox>
          </Row>
        </Tabs.Tab>
        <Tabs.Tab eventKey="2" title={t("addressesSettings")}>
          <Row>
            <h3>{t("personalAddress")}</h3>
            <Row>
              <Col xl={2} lg={2}>
                <label>{t("personalAdderss")}</label>
              </Col>
              <Col xl={2} lg={2}>
                <InlineEdit
                  placeholder={t("clickToEdit")}
                  defaultValue={pStreet}
                  onChange={(value) => {
                    setPStreet(value);
                  }}
                />
              </Col>
            </Row>
            <Row>
              <Col xl={2} lg={2}>
                <label>{t("personalCity")}</label>
              </Col>
              <Col xl={2} lg={2}>
                <InlineEdit
                  placeholder={t("clickToEdit")}
                  defaultValue={pCity}
                  onChange={(value) => {
                    setPCity(value);
                  }}
                />
              </Col>
            </Row>
            <Row>
              <Col xl={2} lg={2}>
                <label>{t("personalZIP")}</label>
              </Col>
              <Col xl={2} lg={2}>
                <InlineEdit
                  placeholder={t("clickToEdit")}
                  defaultValue={pPSC}
                  onChange={(value) => {
                    setPPSC(value);
                  }}
                />
              </Col>
            </Row>
          </Row>
          <Row>
            <Row>
              <Col>
                <h3>{t("invoiceAddress")}</h3>
              </Col>
              <Col>
                <Checkbox
                  checked={invoiceAddress}
                  onChange={(value) => {
                    setInvoiceAddress(!invoiceAddress);
                  }}
                />
              </Col>
            </Row>
            {invoiceAddress ? (
              <>
                <Row>
                  <Col xl={2} lg={2}>
                    <label>{t("invoiceAddress")}</label>
                  </Col>
                  <Col xl={2} lg={2}>
                    <InlineEdit
                      placeholder={t("clickToEdit")}
                      defaultValue={fStreet}
                      onChange={(value) => {
                        setFStreet(value);
                      }}
                    />
                  </Col>
                </Row>
                <Row>
                  <Col xl={2} lg={2}>
                    <label>{t("invoiceCity")}</label>
                  </Col>
                  <Col xl={2} lg={2}>
                    <InlineEdit
                      placeholder={t("clickToEdit")}
                      defaultValue={fCity}
                      onChange={(value) => {
                        setFCity(value);
                      }}
                    />
                  </Col>
                </Row>
                <Row>
                  <Col xl={2} lg={2}>
                    <label>{t("invoiceZIP")}</label>
                  </Col>
                  <Col xl={2} lg={2}>
                    <InlineEdit
                      placeholder={t("clickToEdit")}
                      defaultValue={fPSC}
                      onChange={(value) => {
                        setFPSC(value);
                      }}
                    />
                  </Col>
                </Row>
              </>
            ) : null}
          </Row>
        </Tabs.Tab>
        <Tabs.Tab eventKey="3" title={t("corporateSettings")}>
          <Row>
            <Col>
              <h2>{t("company")}</h2>
            </Col>
            <Col>
              <Checkbox
                defaultChecked={corporate}
                checked={corporate}
                onChange={(value) => {
                  setCorporate(!corporate);
                }}
              />
            </Col>
          </Row>
          {corporate ? (
            <>
              <Row>
                <Col xl={2} lg={2}>
                  <label>{t("companyName")}</label>
                </Col>
                <Col xl={2} lg={2}>
                  <InlineEdit
                    placeholder={t("clickToEdit")}
                    defaultValue={company}
                    onChange={(value) => {
                      setCompany(value);
                    }}
                  />
                </Col>
              </Row>
              <Row>
                <Col xl={2} lg={2}>
                  <label>{t("ic")}</label>
                </Col>
                <Col xl={2} lg={2}>
                  <InlineEdit
                    placeholder={t("clickToEdit")}
                    defaultValue={ic}
                    onChange={(value) => {
                      setIC(value);
                    }}
                  />
                </Col>
              </Row>
              <Row>
                <Col xl={2} lg={2}>
                  <label>{t("dic")}</label>
                </Col>
                <Col xl={2} lg={2}>
                  <InlineEdit
                    placeholder={t("clickToEdit")}
                    defaultValue={dic}
                    onChange={(value) => {
                      setDIC(value);
                    }}
                  />
                </Col>
              </Row>
            </>
          ) : null}
        </Tabs.Tab>
      </Tabs>
      <Button onClick={saveChanges}>{t("saveChanges")}</Button>
    </>
  );
};

export default UserDetail;
