import React, { useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  CheckboxGroup,
  Col,
  Divider,
  Form,
  Input,
  Panel,
  Row,
  Text,
  useToaster,
  VStack,
} from "rsuite";
import { useTranslation } from "react-i18next";
import PasswordInput from "../BasicComponents/PasswordInput";
import { Controller, useForm } from "react-hook-form";
import axios from "axios";
import { basicUrl } from "../../Provider/Backend_URLs";
import Messages from "../BasicComponents/Messages";

const Register = ({ setReload, reload }) => {
  const toaster = useToaster();
  const { t } = useTranslation();
  const [defaultValues, setDefaultValues] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    username: "",
    gdpr: false,
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({ defaultValues });
  const [password, setPassword] = useState("");
  const [gdpr, setGdpr] = useState(false);
  const messages = Messages();

  const onSubmit = (data) => {
    var result;
    //console.log(data);
    axios
      .post(basicUrl + "/register", {
        username: data.username,
        password: data.password,
        email: data.email,
        pStreet: "",
        pCity: "",
        pPSC: "",
        fStreet: "",
        fCity: "",
        fPSC: "",
        phone: "",
        company: "",
        ic: "",
        dic: "",
        gender: "",
        birthDate: "",
        ref: "",
        gdpr: gdpr ? "True" : "False",
        favGenres: "",
      })
      .then((response) => {
        //console.log(response.data);
        result = response.success;
        toaster.push(messages.registerSuccessMessage, {
          placement: "topCenter",
          duration: 3000,
        });
      })
      .catch((error) => {
        toaster.push(messages.registerErrorMessage, {
          placement: "topCenter",
          duration: 3000,
        });
      })
      .finally(() => {
        reset();
        setPassword("");
        setGdpr(false);
        setReload(!reload);
      });
  };
  useEffect(() => {}, [reload]);
  return (
    <Panel
      header={<Text size={"16px"}>{t("signUp")}</Text>}
      bordered
      style={{ width: 800 }}
    >
      <Form fluid onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col xs={24}>
            <Form.Group controlId="user" as={Row}>
              <Col xs={12}>
                <Controller
                  name="username"
                  control={control}
                  rules={{ required: t("usernameRequired") }}
                  render={({ field }) => (
                    <Form.Group>
                      <Form.ControlLabel>{t("username")}</Form.ControlLabel>
                      <Input
                        id={field.name}
                        value={field.value}
                        onChange={field.onChange}
                      />
                      <Form.ErrorMessage
                        show={!!errors[field.name]}
                        placement="bottomStart"
                      >
                        {errors[field.name]?.message}
                      </Form.ErrorMessage>
                    </Form.Group>
                  )}
                />
              </Col>
              <Col xs={12}>
                <Controller
                  name="email"
                  control={control}
                  rules={{
                    required: t("emailRequired"),
                    pattern: {
                      value: /\S+@\S+\.\S+/,
                      message: t("emailInvalid"),
                    },
                  }}
                  render={({ field }) => (
                    <Form.Group>
                      <Form.ControlLabel>{t("email")}</Form.ControlLabel>
                      <Input
                        id={field.name}
                        value={field.value}
                        onChange={field.onChange}
                      />
                      <Form.ErrorMessage
                        show={!!errors[field.name]?.message}
                        placement="bottomStart"
                      >
                        {errors[field.name]?.message}
                      </Form.ErrorMessage>
                    </Form.Group>
                  )}
                />
              </Col>
              <Col xs={12}>
                <Controller
                  name="password"
                  control={control}
                  rules={{
                    required: t("passwordRequired"),
                  }}
                  render={({ field }) => (
                    <Form.Group>
                      <Form.ControlLabel>{t("password")}</Form.ControlLabel>
                      <PasswordInput
                        value={field.value}
                        setValue={(e) => {
                          field.onChange(e);
                          setPassword(e);
                        }}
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
                  name="confirmPassword"
                  control={control}
                  rules={{
                    required: t("passwordConfirmationRequired"),
                    validate: (value) =>
                      value === password || t("passwordsDoNotMatch"),
                  }}
                  render={({ field }) => (
                    <Form.Group>
                      <Form.ControlLabel>
                        {t("passwordConfirmation")}
                      </Form.ControlLabel>
                      <PasswordInput
                        value={field.value}
                        setValue={field.onChange}
                      />
                      <Form.ErrorMessage
                        show={
                          !!errors[field.name] &&
                          errors[field.name].type === "validate"
                        }
                      >
                        {errors[field.name]?.message}
                      </Form.ErrorMessage>
                    </Form.Group>
                  )}
                />
              </Col>
            </Form.Group>
          </Col>
          <Col xs={24}>
            <Form.Group>
              <CheckboxGroup>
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
              </CheckboxGroup>
            </Form.Group>
          </Col>
        </Row>
        <Divider />
        <VStack spacing={10} alignItems="center">
          <Button appearance="primary" type="submit" disabled={!gdpr}>
            {t("signUp")}
          </Button>
        </VStack>
      </Form>
    </Panel>
  );
};

export default Register;
