import React from "react";
import styles from "./RoomCard.module.css";
import { useHistory } from "react-router-dom";
// import axios from 'axios';
import { deleteRoom as deleteRoomRequest } from "../../http";

const RoomCard = ({ room }) => {
  const history = useHistory();
const deleteRoom = async (e, roomId) => {

    e.stopPropagation();

    try {

        const response = await deleteRoomRequest(roomId);

        console.log(response);

        alert('Room Deleted');

        window.location.reload();

    } catch (err) {

        console.log(err);
    }
};

  return (
    <div
      onClick={() => {
        history.push(`/room/${room.id}`);
      }}
      className={styles.card}
    >
      <h3 className={styles.topic}>{room.topic}</h3>
      
      <div
        className={`${styles.speakers} ${
          room.speakers.length === 1 ? styles.singleSpeaker : ""
        }`}
      >
        <div className={styles.avatars}>
          {room.speakers.map((speaker) => (
            <img key={speaker.id} src={speaker.avatar} alt="speaker-avatar" />
          ))}
        </div>
        <div className={styles.names}>
          {room.speakers.map((speaker) => (
            <div key={speaker.id} className={styles.nameWrapper}>
              <span>{speaker.name}</span>
              <img src="/images/chat-bubble.png" alt="chat-bubble" />
            </div>
          ))}
        </div>
      </div>
      <div className={styles.peopleCount}>
        <span>{room.totalPeople}</span>
        <img src="/images/user-icon.png" alt="user-icon" />
      </div>
      <button
        onClick={(e) => deleteRoom(e, room.id)}
        style={{
          marginTop: "10px",
        //   background: "#121212",
          background: "#4f2e29",
          color: "white",
          border: "none",
          padding: "5px 10px",
          borderRadius: "5px",
          cursor: "pointer",
        }}
      >
          🗑️
      </button>
    </div>
    
  );
};

export default RoomCard;
