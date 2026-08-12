import { Constants } from '@projectdysnomia/dysnomia';
import { mdb } from '../helpers/data.js';
import { getPR } from "../helpers/gh.js";
import { isOrganizer } from '../helpers/perms.js';
import { optionsToObj } from '../helpers/commands.js';

/** @type {import('@projectdysnomia/dysnomia').ChatInputApplicationCommandStructure} */
const metadata = {
    name: 'pull',
    description: 'jarvis pull this pr',
    type: Constants.ApplicationCommandTypes.CHAT_INPUT,
    options: [
        {
            name: 'id',
            description: 'id',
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
    let { id } = optionsToObj(interaction.data.options);
    // HACK: Fish and chips
    const event = "fac";
    const repo = "balatro-potato-patch/fish-and-chips";
    if (!mdb.has(event, id)) return interaction.createMessage({ content: "Sorry that id isn't real. Did you mean to add it (/add)?", flags: Constants.MessageFlags.EPHEMERAL });
    await interaction.defer();
    const pr = await getPR(repo, id);

    mdb.set(event, pr.title, id+".title"); // Might as well since we fetched the pr
    return interaction.createMessage("Pull [#"+id+"](<https://github.com/"+repo+"/pull/"+id+">) with: ```sh\ngit fetch origin "+pr.head.sha+" && git checkout "+pr.head.sha+"\n``` or ```gh pr checkout "+id+"```");
};

export {
    metadata,
    execute,
}


