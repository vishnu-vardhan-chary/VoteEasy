
package com.voteeasy.exceptions;

import org.springframework.http.HttpStatus;

public class DuplicateVoteException extends CustomException {
    public DuplicateVoteException(String message) {
        super(message, HttpStatus.CONFLICT, "DUPLICATE_VOTE");
    }
}