const WORKFLOW_URL =
  "https://api.github.com/repos/Darkstar085-dev/odisha-epaper/actions/workflows/epaper.yml/dispatches";

export default {
  async scheduled(controller, env) {
    if (!env.GITHUB_TOKEN) {
      throw new Error("GITHUB_TOKEN secret is not configured.");
    }

    const response = await fetch(WORKFLOW_URL, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "odisha-epaper-cloudflare-scheduler",
      },
      body: JSON.stringify({ ref: "main" }),
    });

    if (!response.ok) {
      const detail = (await response.text()).slice(0, 300);
      console.error(
        `GitHub workflow dispatch failed: HTTP ${response.status} ${detail}`,
      );
      throw new Error(`GitHub workflow dispatch failed: HTTP ${response.status}`);
    }

    console.log(
      `Dispatched epaper.yml for main. Scheduled time: ${new Date(controller.scheduledTime).toISOString()}`,
    );
  },
};
