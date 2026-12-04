import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import messagesService from '../api/services/messages.service.js';
import ErrorTraits from '../lib/traits/error.traits.js';
import queryKeys from '../lib/queryKeys.js';

/**
 * Open messages with a student from an engagement row.
 */
export function useEngagementChat() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [openingId, setOpeningId] = useState(null);

  const startChat = useCallback(
    async (row) => {
      if (!row?.studentId) {
        toast.error('Chat is only available for signed-in students');
        return;
      }
      if (!row?.propertyId) {
        toast.error('Property is missing for this engagement');
        return;
      }

      setOpeningId(row.id);
      try {
        const thread = await messagesService.openThread({
          propertyId: row.propertyId,
          studentId: row.studentId,
        });
        queryClient.invalidateQueries({ queryKey: queryKeys.messages.all });
        navigate(`/messages?thread=${thread.id}`);
      } catch (error) {
        toast.error(ErrorTraits.normalize(error).message);
      } finally {
        setOpeningId(null);
      }
    },
    [navigate, queryClient],
  );

  return { startChat, openingId };
}

export default useEngagementChat;
