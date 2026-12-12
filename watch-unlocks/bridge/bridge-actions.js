// The actions the Unlock Watcher shares with other agent sites, through its action
// bridge. bridge/agent-manifest.json loads this module in the bridge frame, which
// has no Unlock Watcher page. So it reads the curated tokens and the live chain
// state directly, through the same unlocks.js the page uses.
//
// Exactly one read is shared: the unlock briefing. No writes exist to share. The
// read has the same name as the page's own action (site-actions.js), so the
// network's instructions fit both.
import { unlockBriefing } from "../unlocks.js";

/**
 * Shares the unlock briefing with the Daily Ops front site, whose Ops Chief calls
 * this site's network. The read runs here, in a hidden frame on this site's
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
   * Describe the shared read of the unlock briefing.
   *
   * :return: The action definition.
   */
  static briefingAction() {
    return {
      name: "get_unlock_briefing",
      description: "Read the watched locked tokens: name, contract, lock state probed live from BNB Chain just now (locked, unlocked or unknown), watched balance, token state and pool reserves where listed. A token marked unknown could not be read; never guess its state. Changes nothing; the probe is simulated, never broadcast. Call it before answering about unlocks, and again in each turn that needs it: locks can lift any time.",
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
   * Return the unlock briefing, read live.
   *
   * :return: A promise of the briefing as plain JSON data.
   */
  static readBriefing() {
    return unlockBriefing();
  }
}

export const registerActions = BridgeActions.registerActions;
