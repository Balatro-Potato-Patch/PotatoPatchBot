import { Constants } from '@projectdysnomia/dysnomia';
import { mdb } from '../helpers/data.js';
import { isOrganizer } from '../helpers/perms.js';
import { splitMessage } from '../helpers/msg.js';

/** @type {import('@projectdysnomia/dysnomia').ChatInputApplicationCommandStructure} */
const metadata = {
    name: 'list',
    description: 'list prs to check',
    type: Constants.ApplicationCommandTypes.CHAT_INPUT,
    options: [],
    dmPermission: false,
};

function prettify(id, repo) {
    return `[#${id.id} - ${id.title.replaceAll(/([\]/[])/g, "")}](<https://github.com/${repo}/pull/${id.id}>)${id.status === "pending" ? `(WIP by <@${id.owner}>)` : ""}`;
}
/**
 * @param {import('@projectdysnomia/dysnomia').CommandInteraction | import('@projectdysnomia/dysnomia').ComponentInteraction} interaction
 * @param {import('@projectdysnomia/dysnomia').Client} client
 */
const execute = async (interaction, client) => {
    if (!isOrganizer(interaction.user?.id)) return interaction.createMessage({ content: "Sorry you don't have the perms to run this.", flags: Constants.MessageFlags.EPHEMERAL });
    // HACK: Fish and chips
    const event = "fac";
    const repo = "balatro-potato-patch/fish-and-chips";
    const ids = mdb.ensure(event, {});
    const open = [], closed = [];
    for (const id of Object.values(ids)) {
        if (id.status === "closed") {
            closed.push(id);
        } else {
            open.push(id);
        }
    }
    if (!open.length && !closed.length) return interaction.createMessage({ content: "No new prs.", flags: Constants.MessageFlags.EPHEMERAL });
    const msgs = splitMessage(`PR's for ${event}:\nOpen:\n${open.map(v => `- ${prettify(v, repo)}`).join("\n") || "*None*"}\nClose:\n${closed.map(v => `- ${prettify(v, repo)}`).join("\n") || "*None*"}`
);
    for (const msg of msgs) {
        await interaction.createMessage(msg);
    }
};

export {
    metadata,
    execute,
}


