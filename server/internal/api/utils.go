package api

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"

	"github.com/luccas03x/Ask-Me-Anything/server/internal/store/pgstore"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

func (h apiHandler) readRoom(
	w http.ResponseWriter,
	r *http.Request,
) (room pgstore.Room, rawRoomID string, roomID uuid.UUID, ok bool) {
	rawRoomID = chi.URLParam(r, "room_id")
	roomID, err := uuid.Parse(rawRoomID)
	if err != nil {
		http.Error(w, "invalid room id", http.StatusBadRequest)
		return pgstore.Room{}, "", uuid.UUID{}, false
	}

	room, err = h.q.GetRoom(r.Context(), roomID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			http.Error(w, "room not found", http.StatusNotFound)
			return pgstore.Room{}, "", uuid.UUID{}, false
		}

		slog.Error("failed to get room", "error", err)
		http.Error(w, "something went wrong", http.StatusInternalServerError)
		return pgstore.Room{}, "", uuid.UUID{}, false
	}

	return room, rawRoomID, roomID, true
}

// readMessage lê o message_id da URL, busca a mensagem e confere se ela é
// da sala da URL. Sem essa checagem dava para curtir ou responder uma
// pergunta de outra sala usando o id de qualquer sala que existisse.
func (h apiHandler) readMessage(
	w http.ResponseWriter,
	r *http.Request,
	roomID uuid.UUID,
) (message pgstore.Message, rawMessageID string, ok bool) {
	rawMessageID = chi.URLParam(r, "message_id")
	messageID, err := uuid.Parse(rawMessageID)
	if err != nil {
		http.Error(w, "invalid message id", http.StatusBadRequest)
		return pgstore.Message{}, "", false
	}

	message, err = h.q.GetMessage(r.Context(), messageID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			http.Error(w, "message not found", http.StatusNotFound)
			return pgstore.Message{}, "", false
		}

		slog.Error("failed to get message", "error", err)
		http.Error(w, "something went wrong", http.StatusInternalServerError)
		return pgstore.Message{}, "", false
	}

	if message.RoomID != roomID {
		http.Error(w, "message not found", http.StatusNotFound)
		return pgstore.Message{}, "", false
	}

	return message, rawMessageID, true
}

func sendJSON(w http.ResponseWriter, rawData any) {
	data, _ := json.Marshal(rawData)
	w.Header().Set("Content-Type", "application/json")
	_, _ = w.Write(data)
}
