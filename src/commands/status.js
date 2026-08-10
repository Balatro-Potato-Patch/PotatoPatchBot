import { Constants } from '@projectdysnomia/dysnomia';
import { mdb } from '../helpers/data.js';
import { getPR } from "../helpers/gh.js";
import { isOrganizer } from '../helpers/perms.js';
import { optionsToObj } from '../helpers/commands.js';

/** @type {import('@projectdysnomia/dysnomia').ChatInputApplicationCommandStructure} */
const metadata = {
    name: 'status',
    description: 'Set the status of a pr',
    type: Constants.ApplicationCommandTypes.CHAT_INPUT,
    options: [
        {
            name: 'id',
            description: 'id',
            type: Constants.ApplicationCommandOptionTypes.STRING,
            required: true,
        },
        {
            name: 'status',
            description: "Pick one",
            type: Constants.ApplicationCommandOptionTypes.STRING,
            required: true,
            choices: [
                {
                    name: "Open",
                    value: "unresolved",
                },
                {
                    name: "WIP",
                    value: "pending",
                },
                {
                    name: "Closed",
                    value: "closed",
                },
            ],
        }
    ],
    dmPermission: false,
};

/**
 * @param {import('@projectdysnomia/dysnomia').CommandInteraction} interaction
 * @param {import('@projectdysnomia/dysnomia').Client} client
 */
const execute = async (interaction, client) => {
    if (!isOrganizer(interaction.user?.id)) return interaction.createMessage({ content: "Sorry you don't have the perms to run this.", flags: Constants.MessageFlags.EPHEMERAL });
    let { id, status } = optionsToObj(interaction.data.options);
    // HACK: Fish and chips
    const event = "fac";
    const repo = "balatro-potato-patch/fish-and-chips";
    const old = mdb.get(event, id)
    if (!old) return interaction.createMessage({ content: "Sorry that id doesn't exist. Did you mean to add it (/add)?", flags: Constants.MessageFlags.EPHEMERAL });
    if (status === "pending") {
        if (status === old.status && old.owner === interaction.user.id) return interaction.createMessage({ content: "Already that status", flags: Constants.MessageFlags.EPHEMERAL });
        mdb.set(event, status, id+".status");
        mdb.set(event, interaction.user.id, id+".owner");
        return interaction.createMessage("Updated #" + id);
    }
    if (old.status === status) return interaction.createMessage({ content: "Already that status", flags: Constants.MessageFlags.EPHEMERAL });

    mdb.set(event, status, id+".status");
    return interaction.createMessage("Updated #" + id);
};

export {
    metadata,
    execute,
}



