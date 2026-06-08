const RoomDto = require('../dtos/room.dto');
const roomService = require('../services/room-service');

class RoomsController {
    // Delete button logic starts from here
    async destroy(req, res) {
    try {
        const { roomId } = req.params;

        const room = await roomService.getRoom(roomId);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        // Only creator can delete
        console.log('ROOM OWNER:', room.ownerId);
        console.log('LOGGED USER:', req.user.id);
        // if (room.ownerId._id.toString() !== req.user._id.toString()) {
        //     return res.status(403).json({ message: 'Not authorized' });
        // }

        await roomService.delete(roomId);

        return res.json({ message: 'Room deleted successfully' });

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
    // Delete Button logic ends here
    async create(req, res) {
        // room
        const { topic, roomType } = req.body;

        if (!topic || !roomType) {
            return res
                .status(400)
                .json({ message: 'All fields are required!' });
        }

        const room = await roomService.create({
            topic,
            roomType,
            ownerId: req.user._id,
        });

        return res.json(new RoomDto(room));
    }

    async index(req, res) {
        const rooms = await roomService.getAllRooms(['open']);
        const allRooms = rooms.map((room) => new RoomDto(room));
        return res.json(allRooms);
    }

    async show(req, res) {
        const room = await roomService.getRoom(req.params.roomId);

        return res.json(room);
    }

async destroy(req, res) {

    try {

        const roomId = req.params.roomId;

        console.log('DELETE ROOM:', roomId);

        await roomService.deleteRoom(roomId);

        return res.status(200).json({

            success: true,

            message: 'Room deleted'
        });

    } catch (err) {

        console.log(err);

        return res.status(500).json({

            message: 'Delete failed'
        });
    }
}
}

module.exports = new RoomsController();
