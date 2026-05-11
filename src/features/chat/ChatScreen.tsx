import React, { useState, useRef, useEffect } from 'react';
import { Box, Typography, Avatar, Badge, IconButton, TextField, List, ListItemButton, ListItemAvatar, ListItemText, Tooltip, Divider, Container, Breadcrumbs, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import SendIcon from '@mui/icons-material/Send';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import HomeIcon from '@mui/icons-material/Home';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router';
import { useAuth } from '../../lib/hooks/useAuth';
import { useStore } from '../../lib/stores/store';
import { observer } from 'mobx-react-lite';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import agent from '../../lib/api/agent';

export default observer(function ChatScreen() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { userQuery } = useAuth();
  const { chatStore } = useStore();
  const queryClient = useQueryClient();
  const currentUser = userQuery.data;

  // React Query for fetching chat rooms
  const { data: chatRooms = [], isLoading: loadingRooms } = useQuery({
      queryKey: ['chatRooms'],
      queryFn: () => agent.Chat.getMyRooms(),
      enabled: !!currentUser
  });

  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Invalidate chat rooms query when a message is sent or received
  useEffect(() => {
      if (chatStore.messageUpdateTracker > 0) {
          queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
      }
  }, [chatStore.messageUpdateTracker, queryClient]);

  // Connect/Disconnect SignalR on room change
  useEffect(() => {
      chatStore.setActiveRoomId(selectedRoom?.id || null);
      chatStore.clearMessages();
      
      if (selectedRoom) {
          chatStore.joinRoom(selectedRoom.id);
          // Fetch initial messages
          agent.Chat.getMessages(selectedRoom.id, 1, 100)
              .then(messages => {
                  const sorted = messages.sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());
                  chatStore.setMessages(sorted);
                  
                  // Mark as read immediately upon opening
                  agent.Chat.MarkAsRead?.(selectedRoom.id).then(() => {
                      queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
                  }).catch(() => {});
              })
              .catch(err => console.log('Error fetching messages: ', err));
      }
      
      return () => {
          if (selectedRoom) {
              chatStore.leaveRoom(selectedRoom.id);
          }
          chatStore.setActiveRoomId(null);
      };
  }, [selectedRoom, chatStore, queryClient]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatStore.messages, selectedRoom]);

  const handleSend = () => {
    if (!input.trim() || !selectedRoom) return;
    chatStore.sendMessage(input, selectedRoom.id);
    setInput('');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary', cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
          <HomeIcon fontSize="small" />
          <Typography variant="body2">Home</Typography>
        </Box>
        <Typography variant="body2" color="primary" sx={{ fontWeight: 600 }}>Messages</Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'flex',
          height: 'calc(100vh - 200px)',
          minHeight: 500,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 4,
          overflow: 'hidden',
          bgcolor: 'background.paper',
        }}
      >
        {/* Rooms panel */}
        {(!isMobile || !selectedRoom) && (
          <Box sx={{ width: { xs: '100%', md: 300 }, borderRight: { md: '1px solid' }, borderColor: 'divider', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
            <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>Messages</Typography>
            </Box>
            <List disablePadding sx={{ overflow: 'auto', flex: 1 }}>
              {chatRooms.length === 0 && !loadingRooms && (
                  <Typography color="text.secondary" align="center" sx={{ mt: 4 }}>No conversations yet.</Typography>
              )}
              {chatRooms.map((room: any) => (
                <React.Fragment key={room.id}>
                  <ListItemButton selected={selectedRoom?.id === room.id} onClick={() => setSelectedRoom(room)} sx={{ py: 2, px: 2.5 }}>
                    <ListItemAvatar>
                      <Badge badgeContent={room.unreadCount || 0} color="error" invisible={!room.unreadCount}>
                        <Avatar src={room.participantAvatar} sx={{ width: 44, height: 44 }} />
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <Typography variant="body2" sx={{ fontWeight: room.unreadCount > 0 ? 700 : 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {room.participantName || 'Unknown User'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ ml: 1, flexShrink: 0 }}>
                            {room.lastMessageTime || ''}
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {room.lastMessage || 'Start a conversation'}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                  <Divider component="li" />
                </React.Fragment>
              ))}
            </List>
          </Box>
        )}

        {/* Chat panel */}
        {(!isMobile || selectedRoom) && (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            {selectedRoom ? (
              <>
                <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  {isMobile && (
                    <IconButton size="small" onClick={() => setSelectedRoom(null)}>
                      <ArrowBackIcon />
                    </IconButton>
                  )}
                  <Avatar src={selectedRoom.participantAvatar} sx={{ width: 40, height: 40 }} />
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 700 }}>{selectedRoom.participantName}</Typography>
                    <Typography variant="caption" color="success.main">Online</Typography>
                  </Box>
                </Box>

                <Box sx={{ flex: 1, overflow: 'auto', p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {chatStore.messages.map((msg: any) => {
                    const isMine = msg.senderId === currentUser?.id || msg.senderId === 'current'; // fallback
                    return (
                      <Box key={msg.id} sx={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', alignItems: 'flex-end', gap: 1 }}>
                        {!isMine && <Avatar src={selectedRoom.participantAvatar} sx={{ width: 28, height: 28, flexShrink: 0 }} />}
                        <Box sx={{ maxWidth: '70%', p: msg.type === 'file' ? 1.5 : 1.5, borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px', bgcolor: isMine ? 'primary.main' : '#F1F3F5', color: isMine ? 'white' : 'text.primary' }}>
                          {msg.type === 'file' ? (
                            <Box component="a" href={msg.fileUrl} sx={{ display: 'flex', alignItems: 'center', gap: 1, textDecoration: 'none', color: isMine ? 'white' : 'primary.main' }}>
                              <InsertDriveFileIcon fontSize="small" />
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>{msg.fileName}</Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2">{msg.content || msg.text}</Typography>
                          )}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25, justifyContent: 'flex-end' }}>
                            <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.65rem' }}>
                              {msg.timestamp || msg.sentAt ? new Date(msg.timestamp || msg.sentAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </Box>

                <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider', display: 'flex', alignItems: 'flex-end', gap: 1 }}>
                  <Tooltip title="Attach file">
                    <IconButton size="small" color="primary">
                      <AttachFileIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <TextField
                    fullWidth
                    multiline
                    maxRows={4}
                    placeholder="Type a message..."
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    variant="outlined"
                    size="small"
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 4, bgcolor: '#F8F9FA' } }}
                  />
                  <IconButton color="primary" onClick={handleSend} disabled={!input.trim()} sx={{ bgcolor: 'primary.main', color: 'white', '&:hover': { bgcolor: 'primary.dark' }, '&:disabled': { bgcolor: 'action.disabledBackground' } }}>
                    <SendIcon fontSize="small" />
                  </IconButton>
                </Box>
              </>
            ) : (
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', p: 4, textAlign: 'center' }}>
                <SendIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                <Typography variant="h5" color="text.secondary" sx={{ fontWeight: 600 }}>Select a conversation</Typography>
                <Typography variant="body2" color="text.disabled" sx={{ mt: 1 }}>
                  Choose a chat from the list to start messaging.
                </Typography>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Container>
  );
})
