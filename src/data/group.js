import assert from 'node:assert/strict';
import { udb } from '../helpers/data.js';
import { checkOrg } from "../helpers/gh.js";

/**
 * Represents a reason
 * @typedef {Object} Reason
 * @property {string} msg - The user friendly reason message
 * @property {boolean} userFixable - Whether or not a user can perform actions to resolve this
 */

/**
 * @type Object<string, Reason>
 */
const reasons = {
    full: {
        msg: "The group is at max capacity",
        userFixable: false,
    },
    alreadyMember: {
        msg: "The member is already in this group",
        userFixable: false,
    },
    githubUnlinked: {
        msg: "User has not linked their GitHub account",
        userFixable: true,
    },
    githubNotMember: {
        msg: "User is not in the GitHub Organization",
        userFixable: true,
    },
}

Object.entries(reasons).forEach(([n, r]) => r.key = n);

/**
 * Represents the config for a restriction
 * @typedef {Object} BaseRestrictionConfig
 * @property {string} name - Name of the restriction
 */

/**
 * GitHub restriction config
 * @typedef {Object} GithubRestrictionConfig
 * @property {"github"} name
 * @property {boolean} [inOrg=true] If the user must be in the org
 */

const restrictions = {
    github: {
        name: "Requires Linked Github",
        /**
         * @param {string} id
         * @param {BaseRestrictionConfig} config
         * @param {Group} group
         * @returns {GithubRestrictionConfig}
         */
        validate: function(id, config, group) {
            // Type shenanigans go brrr
            /** @type {GithubRestrictionConfig} */
            // @ts-ignore next-line
            const c = config; 
            assert.equal(c.name, "github", "Config name must be 'github'");
            c.inOrg ??= true;
            assert.equal(typeof c.inOrg, "boolean", "Config inOrg must be a boolean");
            return c
        },
        /**
         * @param {string} id
         * @param {GithubRestrictionConfig} config
         * @param {Group} group
         * @returns {Promise<Reason | undefined>}
         */
        unmet: async function(id, config, group) {
            if (!udb.has(id)) {
                return reasons.githubUnlinked;
            }
            const gh = udb.get(id)
            if (config.inOrg) {
                const status = await checkOrg(gh.lastUsername);
                if (status !== "active") return reasons.githubNotMember;
            }
        }
    },
}


class Group {
    constructor(slug, name = "Unamed Group") {
        assert(slug);
        this.slug = slug
        this.name = name
        /** @type string[] */
        this.members = [];
        this.max = Infinity;
        /** @type BaseRestrictionConfig[] */
        this.restrictions = [];
    }

    toJSON() {
        return {
            name: this.name,
            members: this.members,
            max: this.max,
            restrictions: this.restrictions,
            slug: this.slug,
        }
    }

    /**
     * Checks if a user can be added.
     * @param {string} id - The ID of the user to check
     * @param {boolean} full - If true, return all reasons rather than just the first.
     * @returns {Promise<Reason[]>} Reasons why the member can't be added, empty if theres no issues.
     */
    async canAddMember(id, full = false) {
        /** @type Reason[] */
        const rejs = [];
        if (this.members.includes(id)) {
            rejs.push(reasons.alreadyMember);
            if (!full) return rejs;
        }

        if (this.members.length >= this.max) {
            rejs.push(reasons.full);
            if (!full) return rejs;
        }

        for (const restriction of this.restrictions) {
            const r = restrictions[restriction.name];
            assert(r, "An invalid restriction was trying to be loaded.");
            r.validate?.(id, restriction, this);
            const info = await r.unmet(id, restriction, this);
            // TODO: Properly handle this info in a way that allows reasons
            if (info) {
                rejs.push(info);
                if (!full) return rejs;

            };
        }

        return rejs;
    }

    /**
    * Adds a member (does not validate the member meets the restrictions).
    * @param {string} id - The ID of the user to add.
    */
    addMember(id) {
        if (this.members.includes(id)) return;
        this.members.push(id);
        // TODO: logic on add?
    }

    static toJSON(g) {
        return g.toJSON()
    }

    static fromJSON(data) {
        const ret = new Group(data.slug, data.name || undefined);
        ret.members = data.members || ret.members;
        ret.max = data.max ?? ret.max;
        ret.restrictions = data.restrictions || ret.restrictions;
        return ret;
    }
}

export default Group;
export {
    Group,
}
