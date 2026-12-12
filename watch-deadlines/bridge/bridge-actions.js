// The actions the Deadline Watcher shares with other agent sites, through its
// action bridge. bridge/agent-manifest.json loads this module in the bridge frame,
// which has no Deadline Watcher page. So it reads the curated board directly,
// through the same deadlines.js the page uses.
//
// Exactly one read is shared: the deadline briefing. No writes exist to share. The
// read has the same name as the page's own action (site-actions.js), so the
// network's instructions fit both.
import { deadlineBriefing } from "../deadlines.js";

/**
 * Shares the deadline briefing with the Daily Ops front site, whose Ops Chief
 * calls this site's network. The read runs here, in a hidden frame on this site's
 * origin, in the visitor's browser.
 */
class BridgeActions {
  /**
   * The sites allowed to call this action: the Daily Ops front site, as an exact
   * origin. The briefing is public data, so "*" would also be allowed, but it
   * would share it with every site on the web. For local peer testing, add the
   * local front origin here temporarily; see ../README.md.
   */
  static CALLERS = [
    "https://daily-ops-front.vercel.app",
  ];

  /**
   * Register the shared read with the bridge's registry.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.briefingAction());
  }

  /**
   * Describe the shared read of the deadline briefing.
   *
   * :return: The action definition.
   */
  static briefingAction() {
    return {
      name: "get_deadline_briefing",
      description: "Read the curated deadline board: deadlines due today, this week and later, each with its exact UTC instant, WIB display time, days remaining and note, computed against the visitor's current date. Dates are curated facts; never invent or move one. Changes nothing. Call it before answering about deadlines, and again in each turn that needs it: the day moves.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readBriefing,
    };
  }

  /**
   * Return the deadline briefing, computed against now.
   *
   * :return: A promise of the briefing as plain JSON data.
   */
  static readBriefing() {
    return deadlineBriefing();
  }
}

export const registerActions = BridgeActions.registerActions;
