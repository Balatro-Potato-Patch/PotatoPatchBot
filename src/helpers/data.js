import Enmap from "enmap";
import Group from "../data/group.js"

const udb = new Enmap('users');
const mdb = new Enmap('merges');
const gdb = new Enmap({
    name: "groups",
    serializer: Group.toJSON,
    deserializer: Group.fromJSON,
});

export { udb, mdb, gdb };
