import { Constants } from '@projectdysnomia/dysnomia';
import { udb } from '../helpers/data.js';
import { getLogin } from "../server/main.js";
import { checkOrg, addUserToTeam } from "../helpers/gh.js";
import { isOrganizer } from '../helpers/perms.js';

/** @type {import('@projectdysnomia/dysnomia').UserApplicationCommandStructure} */
const metadata = {
    name: 'User Details',
    type: Constants.ApplicationCommandTypes.USER,
    dmPermission: false,
};

/**
 * @param {import('@projectdysnomia/dysnomia').CommandInteraction} interaction
 * @param {import('@projectdysnomia/dysnomia').Client} client
 */
const execute = async (interaction, client) => {
    if (!isOrganizer(interaction.user.id)) return interaction.createMessage({ content: "Sorry you don't have the perms to run this.", flags: Constants.MessageFlags.EPHEMERAL });
    const uid = interaction.data.target_id;
    const ghu = udb.get(uid);

    if (ghu) {
        await interaction.defer(Constants.MessageFlags.EPHEMERAL);
        const status = await checkOrg(ghu.lastUsername);
        if (status === "active") {
            return interaction.createMessage({ content: `Username: ${ghu.lastUsername}\nIn org :tada:`, flags: Constants.MessageFlags.EPHEMERAL });
        } else {
            return interaction.createMessage({ content: `Username: ${ghu.lastUsername}\nNot in org :(`, flags: Constants.MessageFlags.EPHEMERAL });
        }
    } else {
            return interaction.createMessage({ content: `Not linked`, flags: Constants.MessageFlags.EPHEMERAL });
    }
};

export {
    metadata,
    execute,
}
