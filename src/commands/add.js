import { Constants } from '@projectdysnomia/dysnomia';
import { mdb } from '../helpers/data.js';
import { getPR } from "../helpers/gh.js";
import { isOrganizer } from '../helpers/perms.js';
import { optionsToObj } from '../helpers/commands.js';

/** @type {import('@projectdysnomia/dysnomia').ChatInputApplicationCommandStructure} */
const metadata = {
    name: 'add',
    description: 'update prs to check',
    type: Constants.ApplicationCommandTypes.CHAT_INPUT,
    options: [
        {
            name: 'ids',
            description: 'Comma seperated PR ids',
            type: Constants.ApplicationCommandOptionTypes.STRING,
            required: true,
        },
    ],
    dmPermission: false,
};

/**
 * @param {import('@projectdysnomia/dysnomia').CommandInteraction | import('@projectdysnomia/dysnomia').ComponentInteraction} interaction
 * @param {import('@projectdysnomia/dysnomia').Client} client
 */
const execute = async (interaction, client) => {
    if (!isOrganizer(interaction.user?.id)) return interaction.createMessage({ content: "Sorry you don't have the perms to run this.", flags: Constants.MessageFlags.EPHEMERAL });
    await interaction.defer(Constants.MessageFlags.EPHEMERAL);
    let { ids } = optionsToObj(interaction.data.options);
    ids = ids.split(",");
    let added = 0;
    // HACK: Fish and chips
    const event = "fac";
    const repo = "balatro-potato-patch/fish-and-chips";
    mdb.ensure(event, {});
    const seen = new Set();
    for (let id of ids) {
        id = id.trim()
        if (seen.has(id)) continue;
        seen.add(id);
        if (id.match(/[\[\.\[]/)) continue; // Enmap screwing with characters
        if (mdb.has(event, id)) continue;
        const pr = await getPR(repo, id).catch(e => ({error: e}));
        if (!pr || pr?.error) {
            console.error("Error fetching PR for add", repo, id, pr?.error);
            continue;
        }
        mdb.set(event, { id, addedBy: interaction.user?.id, status: "unresolved",title: pr.title}, id);
        added++;
    }
    if (!added) return interaction.createMessage({ content: "No new valid prs to add.", flags: Constants.MessageFlags.EPHEMERAL });
    if (added === ids.length) return interaction.createMessage({ content: `Successfully added all ${added} PR's`, flags: Constants.MessageFlags.EPHEMERAL });
    return interaction.createMessage({ content: `Added ${added}/${ids.length} PR's!`, flags: Constants.MessageFlags.EPHEMERAL });
};

export {
    metadata,
    execute,
}

