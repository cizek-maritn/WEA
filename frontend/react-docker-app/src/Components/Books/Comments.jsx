import { useTranslation } from "react-i18next";
import { Col, Divider, Input, InputGroup, Row } from "rsuite";
import { MdSend } from "react-icons/md";
import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { basicUrl } from "../../Provider/Backend_URLs";
import { AppContext } from "../../Provider/AppProvider";

const Comments = ({ comments, isbn, setUpdate, update }) => {
  const { t } = useTranslation();
  const { store } = useContext(AppContext);
  const [comment, setComment] = useState("");

  const addComment = () => {
    //console.log(store.user);
    axios
      .post(
        basicUrl + "/postComment",
        {
          isbn13: isbn,
          username: store.user.username,
          datetime: new Date(),
          comment: comment,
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
        setComment("");
        setUpdate(!update);
      })
      .catch((error) => {
        //console.error("There was an error!", error);
      });
  };

  useEffect(() => {}, [update]);

  return (
    <Col xs={24}>
      {comments.length > 0 ? (
        comments.map((comment) => (
          <Row>
            <Col xs={4}>
              <p>
                {t("user")}: {comment.username}
              </p>
              <p>
                {comment.datetime.split("T")[0].split("-").reverse().join(". ")}
                <br />
                {comment.datetime.split("T")[1].split(".")[0]}
              </p>
            </Col>
            <Col xs={20} key={comment.id}>
              <p>{comment.comment}</p>
            </Col>
            <Col xs={24}>
              <Divider />
            </Col>
          </Row>
        ))
      ) : (
        <p>{t("noComments")}</p>
      )}
      {store.user ? (
        <Row>
          <Col xs={24}>
            <InputGroup>
              <Input
                block
                as={"textarea"}
                rows={1}
                placeholder={t("addComment")}
                onChange={(value) => setComment(value)}
              />
              <InputGroup.Button color="blue" onClick={addComment}>
                <MdSend />
              </InputGroup.Button>
            </InputGroup>
          </Col>
        </Row>
      ) : (
        <Row>
          <Col xs={24}>
            <i>{t("dontHaveAnAccountComment")}</i>
          </Col>
        </Row>
      )}
    </Col>
  );
};

export default Comments;
