import mqtt from "mqtt";

/**
 * Connects to a broker and returns the client
 * onMessage(topic, payloadString) - incoming messages
 * onStatus(status, err?) - status updates
 */
export function connectBroker(project, onMessage, onStatus) {
  if (!project?.broker?.host) {
    onStatus("error", new Error("Broker host missing"));
    return null;
  }

  const {
    protocol = "ws://",
    host,
    port,
    username,
    password,
    validateCert = true,
  } = project.broker;
  const url = `${protocol}${host}${port ? `:${port}` : ""}`;

  const opts = {
    username: username || undefined,
    password: password || undefined,
    rejectUnauthorized: validateCert,
  };

  const client = mqtt.connect(url, opts);

  client.on("connect", () => onStatus("connected"));
  client.on("reconnect", () => onStatus("reconnecting"));
  client.on("close", () => onStatus("closed"));
  client.on("offline", () => onStatus("offline"));
  client.on("error", (err) => {
    console.error("MQTT error", err);
    onStatus("error", err);
  });

  client.on("message", (topic, payload) => {
    try {
      onMessage(topic, payload.toString());
    } catch (e) {
      console.error("message handler error", e);
    }
  });

  return client;
}

export function subscribe(client, topic, qos = 0) {
  if (!client) return;
  client.subscribe(topic, { qos }, (err) => {
    if (err) console.error("subscribe error", err);
  });
}

export function unsubscribe(client, topic) {
  if (!client) return;
  client.unsubscribe(topic, (err) => {
    if (err) console.error("unsubscribe error", err);
  });
}

export function publish(client, topic, message, retained = false, qos = 0) {
  if (!client) {
    console.warn("publish called without client");
    return;
  }
  client.publish(topic, message, { qos, retained }, (err) => {
    if (err) console.error("publish error", err);
  });
}
