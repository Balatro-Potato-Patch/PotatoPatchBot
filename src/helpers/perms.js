/** @type {import('@projectdysnomia/dysnomia').Client} client */
let client;

function isDev(id) {
    if (id === "517371142508380170") return true; // We love hard coded ids
    return false;
}

function isOrganizer(id) {
    if (isDev(id)) return true;
    if (!id) throw "lmao no id"
    const guild = client.guilds.get(process.env.GUILD_ID);
    if (!guild) throw "lmao no guild"
    const mem = guild.members.get(id);
    if (!mem) throw new Error("Could not get member to check organizer perms");
    return mem.roles.includes(process.env.ORGANIZER_ID);
}


function setClient(c) {
    client = c;
}

export {
    isOrganizer,
    isDev,
    setClient,
}
