import React, {
	createContext,
	type ReactNode,
	useContext,
	useState,
} from "react";
import { io, type Socket } from "socket.io-client";
import api from "../lib/axios";

interface SocketContextType {
	socket: Socket | null;
	isConnected: boolean;
	isAuthenticated: boolean;
	isConnecting: boolean;
	connectSocket: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = () => {
	const context = useContext(SocketContext);
	if (!context) {
		throw new Error("useSocket must be used within a SocketProvider");
	}
	return context;
};

export const SocketProvider: React.FC<{ children: ReactNode }> = ({
	children,
}) => {
	const [socket, setSocket] = useState<Socket | null>(null);
	const [isConnected, setIsConnected] = useState(false);
	const [isAuthenticated, setIsAuthenticated] = useState(false);
	const [isConnecting, setIsConnecting] = useState(false);
	const [wasAuthenticated, setWasAuthenticated] = useState(false);

	const logout = async () => {
		try {
			await api.post("/auth/logout");
		} catch (e) {
			console.error("Logout error:", e);
		}
		localStorage.removeItem("user_id");
		localStorage.removeItem("username");
		window.location.href = "/login";
	};

	const connectSocket = () => {
		setIsConnecting(true);
		if (socket) {
			socket.disconnect();
		}

		const rawUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
		const baseUrl = rawUrl.replace(/\/$/, "");

		const chatSocketInstance = io(baseUrl + "/chat", {
			withCredentials: true,
			autoConnect: false,
		});

		const adminSocketInstance = io(baseUrl + "/admin", {
			withCredentials: true,
			autoConnect: false,
		});

		chatSocketInstance.on("connect_error", (err) => {
			console.error("Chat socket connect error:", err);
			setIsAuthenticated(false);
			setIsConnecting(false);
			// If connect error and was authenticated, logout
			if (wasAuthenticated) {
				logout();
			}
		});

		chatSocketInstance.on("user_joined", (data) => {
			if (data.status === "success") {
				setIsAuthenticated(true);
				setWasAuthenticated(true);
				setIsConnecting(false);
				setIsConnected(true);
			}
		});

		chatSocketInstance.on("disconnect", () => {
			setIsConnected(false);
			// If disconnected and was authenticated, logout (forceful disconnect)
			if (wasAuthenticated) {
				setWasAuthenticated(false);
				logout();
			}
		});

		adminSocketInstance.on("connect_error", (err) => {
			console.error("Admin socket connect error:", err);
		});

		const wrapper = {
			chatSocket: chatSocketInstance,
			adminSocket: adminSocketInstance,
			on(event: string, callback: (...args: any[]) => void) {
				const adminEvents = ['ban', 'terminate', 'revoke', 'user_banned', 'user_terminated', 'user_revoke'];
				if (adminEvents.includes(event)) {
					adminSocketInstance.on(event, callback);
				} else if (event === 'disconnection_established') {
					chatSocketInstance.on('disconnection_established', callback);
					chatSocketInstance.on('user_left', callback);
				} else {
					chatSocketInstance.on(event, callback);
				}
				return this;
			},
			off(event: string, callback?: (...args: any[]) => void) {
				const adminEvents = ['ban', 'terminate', 'revoke', 'user_banned', 'user_terminated', 'user_revoke'];
				if (adminEvents.includes(event)) {
					if (callback) {
						adminSocketInstance.off(event, callback);
					} else {
						adminSocketInstance.off(event);
					}
				} else if (event === 'disconnection_established') {
					if (callback) {
						chatSocketInstance.off('disconnection_established', callback);
						chatSocketInstance.off('user_left', callback);
					} else {
						chatSocketInstance.off('disconnection_established');
						chatSocketInstance.off('user_left');
					}
				} else {
					if (callback) {
						chatSocketInstance.off(event, callback);
					} else {
						chatSocketInstance.off(event);
					}
				}
				return this;
			},
			emit(event: string, ...args: any[]) {
				const adminEvents = ['ban', 'terminate', 'revoke', 'user_banned', 'user_terminated', 'user_revoke'];
				if (adminEvents.includes(event)) {
					adminSocketInstance.emit(event, ...args);
				} else {
					chatSocketInstance.emit(event, ...args);
				}
				return this;
			},
			connect() {
				chatSocketInstance.connect();
				adminSocketInstance.connect();
				return this;
			},
			disconnect() {
				chatSocketInstance.disconnect();
				adminSocketInstance.disconnect();
				return this;
			}
		};

		setSocket(wrapper as unknown as Socket);
		wrapper.connect();

		return wrapper as unknown as Socket;
	};

	// Remove automatic connection on mount
	// useEffect(() => {
	//     const socketInstance = connectSocket();
	//     return () => {
	//         socketInstance.disconnect();
	//     };
	// }, []);

	return (
		<SocketContext.Provider
			value={{
				socket,
				isConnected,
				isAuthenticated,
				isConnecting,
				connectSocket,
			}}
		>
			{children}
		</SocketContext.Provider>
	);
};
