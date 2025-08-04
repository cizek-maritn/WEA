import { useContext, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  Col,
  Form,
  Input,
  Panel,
  Row,
  Text,
  Divider,
  Checkbox,
  VStack,
  Button,
  RadioTileGroup,
  RadioTile,
  useToaster,
  HStack,
} from "rsuite";
import { AppContext } from "../../Provider/AppProvider";
import axios from "axios";
import { basicUrl } from "../../Provider/Backend_URLs";
import { useNavigate } from "react-router-dom";
import Messages from "../BasicComponents/Messages";

const Order = ({ orderItems }) => {
  const { t } = useTranslation();
  const { store, dispatch } = useContext(AppContext);
  const [invoiceAddress, setInvoiceAddress] = useState(false);
  const [gdpr, setGdpr] = useState(false);
  const [company, setCompany] = useState(false);
  const messages = Messages();
  const navigate = useNavigate();
  const toaster = useToaster();
  const style = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    marginTop: "20px",
  };
  const defaultValues = {
    personalAddress: store.user.pStreet ? store.user.pStreet : "",
    personalCity: store.user.pCity ? store.user.pCity : "",
    personalZIP: store.user.pPSC ? store.user.pPSC : "",
    invoiceAddress: store.user.fStreet ? store.user.fStreet : "",
    invoiceCity: store.user.fCity ? store.user.fCity : "",
    invoiceZIP: store.user.fPSC ? store.user.fPSC : "",
    phone: store.user.phone ? store.user.phone : "",
    company: store.user.company ? store.user.company : "",
    ic: store.user.ic ? store.user.ic : "",
    dic: store.user.dic ? store.user.dic : "",
    paymentMethod: null,
  };
  const [totalPrice, setTotalPrice] = useState(
    store.basket.reduce((acc, item) => acc + item.price, 0)
  );
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues });
  const onSubmit = async (data) => {
    var success = false;
    var totalPrice = store.basket.reduce((acc, item) => acc + item.price, 0);
    switch (data.paymentMethod) {
      case "cashOnDelivery":
        totalPrice += 50;
        break;
      case "bankTransfer":
        totalPrice += totalPrice * 0.01;
        break;
      case "cardPayment":
        break;
      default:
        break;
    }
    await axios
      .post(
        basicUrl + "/addOrder",
        {
          pStreet: data.personalAddress,
          pCity: data.personalCity,
          pPSC: data.personalZIP,
          fStreet: data.invoiceAddress,
          fCity: data.invoiceCity,
          fPSC: data.invoiceZIP,
          payMethod: data.paymentMethod,
          phone: data.phone,
          company: data.company,
          ic: data.ic,
          dic: data.dic,
          gdpr: gdpr,
          isbns: store.basket.map((item) => item.isbn13).join(";"),
          totalPrice: totalPrice,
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
        //console.log(response);
        success = true;
        dispatch({ type: "CLEAR_BASKET" });
        toaster.push(messages.orderSentMessage, {
          placement: "topCenter",
          duration: 6000,
        });
      })
      .catch((error) => {
        
      })
      .finally(() => {
        if (success) {
          navigate("/");
        } else {
          toaster.push(messages.orderSentErrorMessage, {
            placement: "topCenter",
            duration: 6000,
          });
        }
      });
  };
  useEffect(() => {
    if (store.user) {
      if (
        store.user.fStreet !== store.user.pStreet &&
        store.user.fCity !== store.user.pCity &&
        store.user.fPSC !== store.user.pPSC
      ) {
        setInvoiceAddress(true);
      }
      return;
    }
  }, [store]);
  return (
    <div style={style}>
      <Panel
        header={
          <Text size={"16px"} style={{ textAlign: "center" }}>
            {t("orderDetails")}
          </Text>
        }
        bordered
        style={{ width: 800 }}
      >
        <Form fluid onSubmit={handleSubmit(onSubmit)}>
          <Row>
            <Col xs={24}>
              <h3>{t("personalAddress")}</h3>
              <Form.Group>
                <Col xs={12}>
                  <Controller
                    name="personalAddress"
                    control={control}
                    rules={{ required: t("personalAddressRequired") }}
                    render={({ field }) => (
                      <Form.Group>
                        <Form.ControlLabel>
                          {t("personalAddress")}
                        </Form.ControlLabel>
                        <Input
                          id={field.name}
                          value={field.value}
                          onChange={field.onChange}
                        />
                        <Form.ErrorMessage show={!!errors[field.name]?.message}>
                          {errors[field.name]?.message}
                        </Form.ErrorMessage>
                      </Form.Group>
                    )}
                  />
                </Col>
                <Col xs={12}>
                  <Controller
                    name="personalCity"
                    control={control}
                    rules={{ required: t("personalCityRequired") }}
                    render={({ field }) => (
                      <Form.Group>
                        <Form.ControlLabel>
                          {t("personalCity")}
                        </Form.ControlLabel>
                        <Input
                          id={field.name}
                          value={field.value}
                          onChange={field.onChange}
                        />
                        <Form.ErrorMessage show={!!errors[field.name]?.message}>
                          {errors[field.name]?.message}
                        </Form.ErrorMessage>
                      </Form.Group>
                    )}
                  />
                </Col>
                <Col xs={12}>
                  <Controller
                    name="personalZIP"
                    control={control}
                    rules={{
                      required: t("personalZIPRequired"),
                      pattern: {
                        value: /^[0-9]*$/,
                        message: t("personalZIPInvalid"),
                      },
                    }}
                    render={({ field }) => (
                      <Form.Group>
                        <Form.ControlLabel>
                          {t("personalZIP")}
                        </Form.ControlLabel>
                        <Input
                          id={field.name}
                          value={field.value}
                          onChange={field.onChange}
                        />
                        <Form.ErrorMessage show={!!errors[field.name]?.message}>
                          {errors[field.name]?.message}
                        </Form.ErrorMessage>
                      </Form.Group>
                    )}
                  />
                </Col>
                <Col xs={12}>
                  <Controller
                    name="phone"
                    control={control}
                    rules={{
                      pattern: {
                        value: /^[0-9]*$/,
                        message: t("phoneNumInvalid"),
                      },
                    }}
                    render={({ field }) => (
                      <Form.Group>
                        <Form.ControlLabel>{t("phoneNum")}</Form.ControlLabel>
                        <Input
                          id={field.name}
                          value={field.value}
                          onChange={field.onChange}
                        />
                        <Form.ErrorMessage show={!!errors[field.name]?.message}>
                          {errors[field.name]?.message}
                        </Form.ErrorMessage>
                      </Form.Group>
                    )}
                  />
                </Col>
                <Col xs={12}>
                  <Checkbox
                    value="invoiceAddress"
                    checked={invoiceAddress}
                    onChange={() => {
                      setInvoiceAddress(!invoiceAddress);
                    }}
                    style={{ marginTop: "20px" }}
                  >
                    {t("invoiceAddressIsDifferent")}
                  </Checkbox>
                </Col>
              </Form.Group>
            </Col>
            {invoiceAddress ? (
              <Col xs={24}>
                <Form.Group as={Row} controlId="invoiceAddress">
                  <Divider>{t("invoiceAddress")}</Divider>
                  <Col xs={12}>
                    <Controller
                      name="invoiceAddress"
                      control={control}
                      rules={{
                        required: invoiceAddress
                          ? t("invoiceAddressRequired")
                          : false,
                      }}
                      render={({ field }) => (
                        <Form.Group>
                          <Form.ControlLabel>
                            {t("invoiceAddress")}
                          </Form.ControlLabel>
                          <Input
                            id={field.name}
                            value={field.value}
                            onChange={field.onChange}
                          />
                          <Form.ErrorMessage
                            show={!!errors[field.name]?.message}
                          >
                            {errors[field.name]?.message}
                          </Form.ErrorMessage>
                        </Form.Group>
                      )}
                    />
                  </Col>
                  <Col xs={12}>
                    <Controller
                      name="invoiceCity"
                      control={control}
                      rules={{
                        required: invoiceAddress
                          ? t("invoiceCityRequired")
                          : false,
                      }}
                      render={({ field }) => (
                        <Form.Group>
                          <Form.ControlLabel>
                            {t("invoiceCity")}
                          </Form.ControlLabel>
                          <Input
                            id={field.name}
                            value={field.value}
                            onChange={field.onChange}
                          />
                          <Form.ErrorMessage
                            show={!!errors[field.name]?.message}
                          >
                            {errors[field.name]?.message}
                          </Form.ErrorMessage>
                        </Form.Group>
                      )}
                    />
                  </Col>
                  <Col xs={12}>
                    <Controller
                      name="invoiceZIP"
                      control={control}
                      rules={{
                        required: invoiceAddress
                          ? t("invoiceZIPRequired")
                          : false,
                        pattern: {
                          value: /^[0-9]*$/,
                          message: invoiceAddress
                            ? t("invoiceZIPInvalid")
                            : false,
                        },
                      }}
                      render={({ field }) => (
                        <Form.Group>
                          <Form.ControlLabel>
                            {t("invoiceZIP")}
                          </Form.ControlLabel>
                          <Input
                            id={field.name}
                            value={field.value}
                            onChange={field.onChange}
                          />
                          <Form.ErrorMessage
                            show={!!errors[field.name]?.message}
                          >
                            {errors[field.name]?.message}
                          </Form.ErrorMessage>
                        </Form.Group>
                      )}
                    />
                  </Col>
                </Form.Group>
              </Col>
            ) : null}
            <Col xs={24}>
              <Form.Group as={Row} controlId="company">
                <Divider />
                <h3>{t("company")}</h3>
                <Col xs={24}>
                  <Checkbox
                    name="companyCheckbox"
                    checked={company}
                    onChange={() => {
                      setCompany(!company);
                    }}
                  >
                    {t("companyCheckbox")}
                  </Checkbox>
                </Col>
                {company ? (
                  <>
                    <Col xs={24}>
                      <Controller
                        name="company"
                        control={control}
                        rules={{
                          required: company ? t("companyNameRequired") : false,
                        }} //required only if company is checked
                        render={({ field }) => (
                          <Form.Group>
                            <Form.ControlLabel>
                              {t("companyName")}
                            </Form.ControlLabel>
                            <Input
                              id={field.name}
                              value={field.value}
                              onChange={field.onChange}
                            />
                            <Form.ErrorMessage
                              show={!!errors[field.name]?.message}
                            >
                              {errors[field.name]?.message}
                            </Form.ErrorMessage>
                          </Form.Group>
                        )}
                      />
                    </Col>
                    <Col xs={12}>
                      <Controller
                        name="ic"
                        control={control}
                        rules={{ required: company ? t("icRequired") : false }}
                        render={({ field }) => (
                          <Form.Group>
                            <Form.ControlLabel>{t("ic")}</Form.ControlLabel>
                            <Input
                              id={field.name}
                              value={field.value}
                              onChange={field.onChange}
                            />
                            <Form.ErrorMessage
                              show={!!errors[field.name]?.message}
                            >
                              {errors[field.name]?.message}
                            </Form.ErrorMessage>
                          </Form.Group>
                        )}
                      />
                    </Col>
                    <Col xs={12}>
                      <Controller
                        name="dic"
                        control={control}
                        rules={{ required: company ? t("dicRequired") : false }}
                        render={({ field }) => (
                          <Form.Group>
                            <Form.ControlLabel>{t("dic")}</Form.ControlLabel>
                            <Input
                              id={field.name}
                              value={field.value}
                              onChange={field.onChange}
                            />
                            <Form.ErrorMessage
                              show={!!errors[field.name]?.message}
                            >
                              {errors[field.name]?.message}
                            </Form.ErrorMessage>
                          </Form.Group>
                        )}
                      />
                    </Col>
                  </>
                ) : null}
              </Form.Group>
            </Col>
            <Col xs={24}>
              <Form.Group as={Row} controlId="paymentMethod">
                <Divider />
                <h3>{t("paymentMethod")}</h3>
                <Controller
                  name="paymentMethod"
                  control={control}
                  rules={{ required: t("paymentMethodRequired") }}
                  render={({ field }) => (
                    <Form.Group>
                      <RadioTileGroup
                        onChange={(e) => {
                          if (e === "cashOnDelivery") {
                            setTotalPrice(
                              store.basket.reduce(
                                (acc, item) => acc + item.price,
                                0
                              ) + 50
                            );
                          }
                          if (e === "cardPayment") {
                            setTotalPrice(
                              store.basket.reduce(
                                (acc, item) => acc + item.price,
                                0
                              ) +
                                store.basket.reduce(
                                  (acc, item) => acc + item.price,
                                  0
                                ) *
                                  0.01
                            );
                          }
                          if (e === "bankTransfer") {
                            setTotalPrice(
                              store.basket.reduce(
                                (acc, item) => acc + item.price,
                                0
                              )
                            );
                          }
                          field.onChange(e);
                        }}
                        value={field.value}
                      >
                        <RadioTile
                          label={t("cashOnDelivery")}
                          value={"cashOnDelivery"}
                        >
                          {t("cashOnDeliveryDetail")}
                        </RadioTile>
                        <RadioTile
                          label={t("bankTransfer")}
                          value={"bankTransfer"}
                        >
                          {t("bankTransferDetail")}
                        </RadioTile>
                        <RadioTile
                          label={t("cardPayment")}
                          value={"cardPayment"}
                        >
                          {t("cardPaymentDetail")}
                        </RadioTile>
                      </RadioTileGroup>
                      <Form.ErrorMessage show={!!errors[field.name]?.message}>
                        {errors[field.name]?.message}
                      </Form.ErrorMessage>
                    </Form.Group>
                  )}
                />
              </Form.Group>
            </Col>
            <Col xs={24}>
              <Checkbox
                value="gdpr"
                checked={gdpr}
                onChange={() => {
                  setGdpr(!gdpr);
                }}
              >
                {t("gdpr")}*
              </Checkbox>
              <Form.HelpText>*{t("gdprRequired")}</Form.HelpText>
            </Col>
          </Row>
          <Divider />
          <VStack spacing={10} alignItems="center">
            <HStack spacing={60} alignItems="center">
              <Text size={17}>
                {t("totalPrice")}: {totalPrice + " " + t("currency")}
              </Text>
              <Button appearance="primary" type="submit" disabled={!gdpr}>
                {t("sendOrder")}
              </Button>
            </HStack>
          </VStack>
        </Form>
      </Panel>
    </div>
  );
};

export default Order;
